import { Download } from 'lucide-react';
import { exportPagesToExcel } from '../utils/exportPageData';
import { toast } from 'sonner@2.0.3';

interface ExportPageDataButtonProps {
  operatorName?: string;
}

export function ExportPageDataButton({ operatorName = '赵佳宇' }: ExportPageDataButtonProps) {
  const handleExport = () => {
    try {
      const result = exportPagesToExcel(operatorName);
      
      if (result.success) {
        toast.success(`成功导出 ${result.totalPages} 个页面数据`, {
          description: `文件名：${result.fileName}`,
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('导出失败:', error);
      toast.error('导出失败，请稍后重试');
    }
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-4 py-2 bg-white border border-[#D9D9D9] rounded hover:border-[#4D7CFE] hover:text-[#4D7CFE] transition-colors"
      style={{ fontSize: '12px', color: '#333333' }}
    >
      <Download className="w-4 h-4" />
      <span>导出假期页面数据</span>
    </button>
  );
}
