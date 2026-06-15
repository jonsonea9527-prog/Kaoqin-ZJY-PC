import { MessageCircle, CreditCard } from "lucide-react";

export function RenewalFloatingButtons() {
  return (
    <div className="fixed right-6 bottom-6 flex flex-col gap-3 z-30">
      {/* 客服按钮 */}
      <button className="w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded shadow-lg flex items-center justify-center transition-colors">
        <MessageCircle className="w-5 h-5" />
      </button>
      
      {/* 续费按钮 */}
      <button className="w-12 h-12 bg-orange-500 hover:bg-orange-600 text-white rounded shadow-lg flex items-center justify-center transition-colors">
        <CreditCard className="w-5 h-5" />
      </button>
    </div>
  );
}
