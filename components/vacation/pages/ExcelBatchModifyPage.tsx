import { ArrowLeft, Download, Upload, Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner@2.0.3";
import { OrganizationTreeSidebar } from "../sidebars/OrganizationTreeSidebar";

interface ExcelBatchModifyPageProps {
  onBack: () => void;
}

export function ExcelBatchModifyPage({ onBack }: ExcelBatchModifyPageProps) {
  // 步骤完成状态
  const [step1Completed, setStep1Completed] = useState(false);
  const [step2Completed, setStep2Completed] = useState(false);
  const [step3Completed, setStep3Completed] = useState(false);
  const [step4Completed, setStep4Completed] = useState(false);

  // 假期选择
  const [selectedHolidays, setSelectedHolidays] = useState<string[]>([]);
  const holidays = [
    { id: "holiday1", name: "普通假1-测试" },
  ];

  // 部门人员选择
  const [selectedDepartment, setSelectedDepartment] = useState("全公司");
  const [employeeType, setEmployeeType] = useState("全部员工");
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  // 文件选择
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Loading状态
  const [isDownloading, setIsDownloading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // 查看发放规则弹窗
  const [showRulesModal, setShowRulesModal] = useState(false);

  // 上传确认弹窗
  const [showUploadConfirm, setShowUploadConfirm] = useState(false);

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

    if (!selectedDepartment || selectedDepartment === "") {
      toast.error("请选择需要导出的部门/人员");
      return;
    }

    // 开始下载
    setIsDownloading(true);

    // 模拟下载过程
    setTimeout(() => {
      setIsDownloading(false);
      
      // 创建虚拟下载链接
      const link = document.createElement("a");
      link.href = "#";
      link.download = "员工假期余额模板.xlsx";
      
      toast.success("模板下载成功");
      
      // 标记第一步完成
      setStep1Completed(true);
      // 第二步自动完成
      setStep2Completed(true);
    }, 1500);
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

      setSelectedFile(file);
      setStep3Completed(true);
      toast.success(`已选择：${file.name}`);
    }
  };

  // 上传文件
  const handleUpload = () => {
    if (!selectedFile) {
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
      setStep4Completed(true);
      toast.success("上传成功，员工假期余额已更新");
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 头部导航 */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回余额
          </button>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          {/* 页面标题 */}
          <div className="mb-6">
            <h1 className="text-2xl mb-2" style={{ color: "#333333" }}>员工假期余额</h1>
            <div className="flex items-center gap-3">
              <span style={{ color: "#666666" }}>修改余额</span>
              <span className="text-blue-500">多有效期余额修改</span>
              <span className="text-gray-400">|</span>
              <span className="text-blue-500">增量导入</span>
            </div>
          </div>

          {/* 第一步：下载模板 */}
          <div className="bg-white rounded-lg p-6 mb-4" style={{ boxShadow: "0 1px 4px rgba(0, 0, 0, 0.08)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500 text-white">
                {step1Completed ? <Check className="w-5 h-5" /> : "1"}
              </div>
              <h2 className="text-lg" style={{ color: "#333333" }}>下载员工假期余额模板</h2>
            </div>

            <div className="ml-11">
              {/* 按钮组 */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={handleDownloadTemplate}
                  disabled={isDownloading}
                  className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-blue-300 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  {isDownloading ? "模板导出中..." : "下载模板"}
                </button>
                <button
                  onClick={() => setShowRulesModal(true)}
                  className="text-blue-500 hover:text-blue-600 transition-colors"
                >
                  查看发放规则
                </button>
              </div>

              {/* 假期选择 */}
              <div className="mb-6">
                <div className="mb-2" style={{ color: "#333333" }}>选择需要导入的假期</div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedHolidays.length === holidays.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span style={{ color: "#666666" }}>全选</span>
                  </label>
                  {holidays.map((holiday) => (
                    <label key={holiday.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedHolidays.includes(holiday.id)}
                        onChange={() => toggleHoliday(holiday.id)}
                        className="w-4 h-4"
                      />
                      <span style={{ color: "#666666" }}>{holiday.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 部门人员选择 */}
              <div>
                <div className="mb-2" style={{ color: "#333333" }}>选择需要导入的部门/人员</div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsSidebarExpanded(true)}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:border-blue-500 transition-colors"
                  >
                    <span style={{ color: "#666666" }}>{selectedDepartment}</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>
                  <select
                    value={employeeType}
                    onChange={(e) => setEmployeeType(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded"
                    style={{ color: "#666666" }}
                  >
                    <option value="全部员工">全部员工</option>
                    <option value="正式员工">正式员工</option>
                    <option value="试用期员工">试用期员工</option>
                    <option value="实习生">实习生</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* 第二步：填写模板说明 */}
          <div className="bg-white rounded-lg p-6 mb-4" style={{ boxShadow: "0 1px 4px rgba(0, 0, 0, 0.08)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step2Completed ? 'bg-blue-500' : 'bg-gray-300'} text-white`}>
                {step2Completed ? <Check className="w-5 h-5" /> : "2"}
              </div>
              <h2 className="text-lg" style={{ color: "#333333" }}>在模板中输入修改后的余额</h2>
            </div>

            <div className="ml-11">
              <div className="bg-blue-50 p-4 rounded mb-4">
                <div className="mb-2" style={{ color: "#333333" }}>余额修改示例：</div>
                <p style={{ color: "#666666" }}>
                  示例：员工芳菲当前剩余年假12天，本年需新增3天，增加后年假一共15天，则应在Excel中输入15
                </p>
              </div>

              {/* 表格示例 */}
              <div className="border border-gray-200 rounded overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left border-b border-gray-200" style={{ color: "#333333" }}>
                        当前剩余
                      </th>
                      <th className="px-4 py-2 text-left border-b border-gray-200" style={{ color: "#333333" }}>
                        Excel应输入
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-3 border-b border-gray-200" style={{ color: "#666666" }}>
                        员工 芳菲 12天
                      </td>
                      <td className="px-4 py-3 border-b border-gray-200" style={{ color: "#666666" }}>
                        员工 芳菲 15天
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 第三步：选择文件 */}
          <div className="bg-white rounded-lg p-6 mb-4" style={{ boxShadow: "0 1px 4px rgba(0, 0, 0, 0.08)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step3Completed ? 'bg-blue-500' : 'bg-gray-300'} text-white`}>
                {step3Completed ? <Check className="w-5 h-5" /> : "3"}
              </div>
              <h2 className="text-lg" style={{ color: "#333333" }}>请选择填写好的Excel文件</h2>
            </div>

            <div className="ml-11">
              <input
                type="file"
                id="file-upload"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center gap-2 bg-white text-blue-500 border border-blue-500 px-4 py-2 rounded hover:bg-blue-50 cursor-pointer transition-colors"
              >
                选择模板
              </label>
              {selectedFile && (
                <div className="mt-3 flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span style={{ color: "#666666" }}>已选择：{selectedFile.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* 第四步：上传文件 */}
          <div className="bg-white rounded-lg p-6 mb-4" style={{ boxShadow: "0 1px 4px rgba(0, 0, 0, 0.08)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step4Completed ? 'bg-blue-500' : 'bg-gray-300'} text-white`}>
                {step4Completed ? <Check className="w-5 h-5" /> : "4"}
              </div>
              <h2 className="text-lg" style={{ color: "#333333" }}>上传修改好的员工假期余额</h2>
            </div>

            <div className="ml-11">
              <button
                onClick={handleUpload}
                disabled={!selectedFile || isUploading}
                className="flex items-center gap-2 bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                <Upload className="w-4 h-4" />
                {isUploading ? "上传中..." : "上传"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 查看发放规则弹窗 */}
      {showRulesModal && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-30 z-[1001]"
            onClick={() => setShowRulesModal(false)}
          />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg p-6 z-[1010] w-[31.25rem]"
            style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}
          >
            <h3 className="text-lg mb-4" style={{ color: "#333333" }}>假期发放规则</h3>
            <div className="space-y-3 mb-6">
              {holidays.map((holiday) => (
                <div key={holiday.id} className="border-b border-gray-200 pb-3">
                  <div className="mb-1" style={{ color: "#333333" }}>{holiday.name}</div>
                  <div className="text-sm" style={{ color: "#666666" }}>
                    按照国家法定标准发放，员工入职满一年后享有年假权益
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowRulesModal(false)}
                className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition-colors"
              >
                我知道了
              </button>
            </div>
          </div>
        </>
      )}

      {/* 上传确认弹窗 */}
      {showUploadConfirm && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-30 z-[1001]" />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg p-6 z-[1010] w-[25rem]"
            style={{ boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)" }}
          >
            <h3 className="text-lg mb-4" style={{ color: "#333333" }}>确认上传</h3>
            <p className="mb-6" style={{ color: "#666666" }}>
              上传成功后，Excel中的余额会覆盖系统中的余额。确定上传吗？
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowUploadConfirm(false)}
                className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                style={{ color: "#666666" }}
              >
                取消
              </button>
              <button
                onClick={confirmUpload}
                className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        </>
      )}

      {/* 组织架构侧边栏 */}
      <OrganizationTreeSidebar
        isExpanded={isSidebarExpanded}
        onClose={() => setIsSidebarExpanded(false)}
        selectedDepartment={selectedDepartment}
        onSelectDepartment={setSelectedDepartment}
      />
    </div>
  );
}
