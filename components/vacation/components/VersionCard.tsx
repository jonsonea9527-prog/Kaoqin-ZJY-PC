import { Shield } from "lucide-react";

export function VersionCard() {
  return (
    <div className="fixed bottom-8 left-4 w-56 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-40">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
          <Shield className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <div className="text-gray-900 mb-1">假勤高级版</div>
          <div className="text-gray-500 text-xs mb-3">有效期至 2026.11.11</div>
          <button className="w-full text-blue-600 border border-blue-600 rounded px-3 py-1 text-xs hover:bg-blue-50 transition-colors">
            查看权益
          </button>
        </div>
      </div>
    </div>
  );
}