import { Search, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';

export function ShiftManagement() {
  const shifts = [
    { id: 1, name: '0001', time: '12:05~23:57' },
    { id: 2, name: '0904', time: '08:00~17:00' },
    { id: 3, name: '0905', time: '20:00~次日08:00' },
    { id: 4, name: '789', time: '14:40~14:50' },
    { id: 5, name: 'A1C', time: '08:00~13:00 16:00~23:00' },
    { id: 6, name: 'A1甲', time: '08:00~16:00' },
    { id: 7, name: 'A1D', time: '06:00~20:00' },
    { id: 8, name: 'A2D', time: '12:00~次日06:00' },
    { id: 9, name: 'A2T', time: '08:00~17:00' },
    { id: 10, name: 'A3', time: '08:00~16:30' }
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h1 className="text-xl">班次管理</h1>
          <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">已开通团队</span>
        </div>
      </div>

      <div className="mb-6 flex gap-3">
        <Button className="bg-blue-600 hover:bg-blue-700">+ 新增班次</Button>
        <Button variant="outline" className="text-gray-600 border-gray-300">
          导出班次 <span className="ml-1 text-xs text-gray-400">仅导出</span>
        </Button>
      </div>

      <Card>
        <div className="p-4 border-b border-gray-200 flex items-center gap-4">
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-300">
            全部班次
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <div className="relative flex-1 max-w-xs ml-auto">
            <input
              type="text"
              placeholder="请输入班次名称"
              className="w-full pl-3 pr-10 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>
        </div>

        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-sm text-gray-600">班次名称</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">考勤时间</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">操作 ⓘ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {shifts.map((shift) => (
              <tr key={shift.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <span className="text-sm text-blue-600 hover:underline cursor-pointer">
                    {shift.name}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-gray-700">{shift.time}</td>
                <td className="px-4 py-4">
                  <div className="flex gap-2 text-sm">
                    <button className="text-blue-600 hover:underline">编辑</button>
                    <button className="text-blue-600 hover:underline">删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-500">共175项</div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm">1</button>
            <button className="px-3 py-1 hover:bg-gray-100 rounded text-sm">2</button>
            <button className="px-3 py-1 hover:bg-gray-100 rounded text-sm">3</button>
            <button className="px-3 py-1 hover:bg-gray-100 rounded text-sm">4</button>
            <button className="px-3 py-1 hover:bg-gray-100 rounded text-sm">5</button>
            <span className="px-2 text-gray-400">···</span>
            <button className="px-3 py-1 hover:bg-gray-100 rounded text-sm">18</button>
            <button className="p-2 hover:bg-gray-100 rounded">
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-500 ml-2">10 条/页</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
