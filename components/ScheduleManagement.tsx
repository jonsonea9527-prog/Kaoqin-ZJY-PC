import { ChevronDown, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';

export function ScheduleManagement() {
  const schedules = [
    {
      id: 1,
      name: '佳宁测试考勤组 2025-11月排班',
      creator: '赵佳宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 2,
      name: '排班组-灯塔打卡 2025-11月排班',
      creator: '赵佳宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 3,
      name: '办公室打卡门考勤组 2025-11月排班',
      creator: '孙宋艳',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 4,
      name: '人事 2025-10月排班',
      creator: '何亚宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 5,
      name: '塞梅梅组 2025-10月排班',
      creator: '赵佳宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 6,
      name: '办公室打卡门考勤组 2025-10月排班',
      creator: '孙宋艳',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 7,
      name: '测试-黄峰 2025-10月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 8,
      name: '塞梅梅组 2025-09月排班',
      creator: '赵佳宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 9,
      name: '测试-黄桧瑜 2025-09月排班',
      creator: '黄桧瑜',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 10,
      name: '排班组-本排班一卡 2025-09月排班',
      creator: '董团团',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 11,
      name: '人事 2025-09月排班',
      creator: '何亚宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 12,
      name: '办公室打卡门考勤组 2025-09月排班',
      creator: '孙宋艳',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 13,
      name: '排班组-灯塔打卡 2025-09月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 14,
      name: '排班组-灯塔打卡 2025-08月排班',
      creator: '黄桧瑜',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 15,
      name: '运营测试 2025-08月排班',
      creator: '缪馨',
      department: '得尔夫集团',
      submitTime: '',
      people: 5,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 16,
      name: '人事 2025-08月排班',
      creator: '何亚宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 17,
      name: '办公室打卡门考勤组 2025-08月排班',
      creator: '韦小宝',
      department: '得尔夫集团',
      submitTime: '',
      people: 0,
      status: '保存',
      needApproval: '否'
    },
    {
      id: 18,
      name: '刘骏霖 2025-07月排班',
      creator: '',
      department: '得尔夫集团',
      submitTime: '',
      people: 1,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 19,
      name: '运营测试 2025-07月排班',
      creator: '缪馨顺',
      department: '得尔夫集团',
      submitTime: '',
      people: 5,
      status: '已发布',
      needApproval: '否'
    },
    {
      id: 20,
      name: '人事 2025-07月排班',
      creator: '何亚宁',
      department: '得尔夫集团',
      submitTime: '',
      people: 2,
      status: '已发布',
      needApproval: '否'
    }
  ];

  return (
    <div className="p-6">
      <h1 className="text-xl mb-6">排班</h1>

      <div className="mb-6 flex items-center gap-4">
        <Button className="bg-blue-600 hover:bg-blue-700">去排班</Button>
        <Button variant="outline" className="text-gray-600 border-gray-300">导出排班</Button>
        
        <div className="flex items-center gap-3 ml-auto">
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-300">
            排班状态
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-300">
            全部
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-300">
            选择考勤组
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-gray-300">
            发起时间
            <span className="text-gray-500">2025-01</span>
            <span className="text-gray-400">~</span>
            <span className="text-gray-500">2025-12</span>
            <Calendar className="w-4 h-4 text-gray-400" />
          </button>
          <Button className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </div>
      </div>

      <Card>
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-sm text-gray-600">排班名称</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">排班人</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">所属部门</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">提交时间</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">排班人数</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">排班状态</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">是否需要审批</th>
              <th className="px-4 py-3 text-left text-sm text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {schedules.map((schedule) => (
              <tr key={schedule.id} className="hover:bg-gray-50">
                <td className="px-4 py-4 text-sm text-gray-700">{schedule.name}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{schedule.creator}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{schedule.department}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{schedule.submitTime}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{schedule.people}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{schedule.status}</td>
                <td className="px-4 py-4 text-sm text-gray-700">{schedule.needApproval}</td>
                <td className="px-4 py-4">
                  <div className="flex gap-2 text-sm">
                    <button className="text-blue-600 hover:underline">编辑</button>
                    <button className="text-blue-600 hover:underline">详情</button>
                    {schedule.status === '保存' && (
                      <button className="text-blue-600 hover:underline">发布</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
