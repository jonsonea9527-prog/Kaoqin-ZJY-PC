import React from 'react';

interface AttendanceEvidenceCardProps {
  employeeName: string;
  month: string; // e.g. "2025年10月"
  sheetName: string; // e.g. "2025年10月示例考勤确认单"
}

export function AttendanceEvidenceCard({ employeeName, month, sheetName }: AttendanceEvidenceCardProps) {
  // 模拟考勤数据
  const attendanceData = [
    { label: '姓 名', value: employeeName },
    { label: '本月应出勤天数', value: '23' },
    { label: '病假天数', value: '1' },
    { label: '事假天数', value: '0' },
    { label: '调休天数', value: '0' },
    { label: '加班天数', value: '0' },
  ];

  // 模拟印章数据
  const sealData = {
    title: `${sheetName}确认记录`,
    items: [
      { label: '员工姓名：', value: '员工' },
      { label: 'UserID：', value: '250410073235454633' },
      { label: '确认方式：', value: '员工手动确认' },
      { label: '查看时间：', value: '2025年11月12日16时08分02秒' },
      { label: '确认时间：', value: '2025年11月13日14时41分55秒' },
    ],
  };

  return (
    <div
      style={{
        width: '568px',
        height: '669px',
        position: 'relative',
        borderRadius: '2px',
        overflow: 'hidden',
      }}
    >
      {/* 锯齿纹理装饰边框层 - 颜色 #CCEAFF */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `
            linear-gradient(135deg, #b8dfff 25%, transparent 25%),
            linear-gradient(225deg, #b8dfff 25%, transparent 25%),
            linear-gradient(315deg, #b8dfff 25%, transparent 25%),
            linear-gradient(45deg, #b8dfff 25%, transparent 25%)
          `,
          backgroundSize: '12px 12px',
          backgroundPosition: '0 0, 0 6px, 6px -6px, 6px 0',
          backgroundColor: '#CCEAFF',
        }}
      />

      {/* 白色内容区域 */}
      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          right: '20px',
          bottom: '20px',
          backgroundColor: '#fff',
          padding: '32px 24px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* 主标题 - 宋体衬线字体，加粗 */}
        <h2
          style={{
            fontFamily: '"SimSun", "宋体", "Songti SC", serif',
            fontSize: '32px',
            color: '#171A1D',
            textAlign: 'center',
            letterSpacing: '4px',
            margin: 0,
            fontWeight: 800,
          }}
        >
          员工的考勤存证
        </h2>

        {/* 日期旗标 - 175px宽，左右内凹三角 */}
        <div
          style={{
            marginTop: '20px',
            position: 'relative',
            width: '175px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* 内凹三角旗标背景 */}
          <svg
            width="175"
            height="36"
            viewBox="0 0 175 36"
            fill="none"
            style={{ position: 'absolute', inset: 0 }}
          >
            <polygon points="0,0 175,0 165,18 175,36 0,36 10,18" fill="#FF8F95" />
          </svg>
          {/* 文字覆盖层 */}
          <span
            style={{
              position: 'relative',
              zIndex: 1,
              color: '#fff',
              fontSize: '20px',
              fontWeight: 500,
              letterSpacing: '2px',
              whiteSpace: 'nowrap',
            }}
          >
            {month}
          </span>
        </div>

        {/* 装饰分割线 - 带菱形 */}
        <div
          style={{
            marginTop: '16px',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ flex: 1, height: '1px', backgroundColor: '#c8d8ec' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0 8px' }}>
            <div
              style={{
                width: '6px',
                height: '6px',
                backgroundColor: '#7eb0e0',
                transform: 'rotate(45deg)',
                borderRadius: '1px',
              }}
            />
            <div
              style={{
                width: '8px',
                height: '8px',
                backgroundColor: '#4a9ad9',
                transform: 'rotate(45deg)',
                borderRadius: '1px',
              }}
            />
            <div
              style={{
                width: '6px',
                height: '6px',
                backgroundColor: '#7eb0e0',
                transform: 'rotate(45deg)',
                borderRadius: '1px',
              }}
            />
          </div>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#c8d8ec' }} />
        </div>

        {/* 账单列表区 - 398px宽，带#CCEAFF外边框 */}
        <div
          style={{
            marginTop: '20px',
            width: '398px',
            border: '1px solid #CCEAFF',
            borderRadius: '4px',
            padding: '0 16px',
            position: 'relative',
          }}
        >
          {/* 子标题 18px */}
          <div
            style={{
              fontSize: '18px',
              fontWeight: 700,
              color: '#171A1D',
              textAlign: 'center',
              padding: '20px 0',
            }}
          >
            {sheetName}
          </div>

          {/* 数据行 - 文本16px */}
          {attendanceData.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '48px',
                borderTop: '1px solid #E9E9E9',
                padding: '0 4px',
              }}
            >
              <span style={{ fontSize: '16px', color: '#171A1D', letterSpacing: item.label === '姓 名' ? '8px' : '0' }}>
                {item.label}
              </span>
              <span style={{ fontSize: '16px', color: '#171A1D' }}>
                {item.value}
              </span>
            </div>
          ))}

          {/* 红色印章 - 绝对定位覆盖在列表上方，透明背景 */}
          <div
            style={{
              position: 'absolute',
              top: '60px',
              right: '-8px',
              width: '320px',
              zIndex: 10,
            }}
          >
            <div
              style={{
                backgroundColor: 'transparent',
                border: '3px double #FF0000',
                borderRadius: '8px',
                padding: '12px 14px',
              }}
            >
              {/* 印章标题 */}
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#FF0000',
                  textAlign: 'center',
                  marginBottom: '8px',
                  lineHeight: '1.4',
                }}
              >
                {sealData.title}
              </div>

              {/* 印章信息行 */}
              {sealData.items.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    fontSize: '11px',
                    color: '#FF0000',
                    lineHeight: '1.8',
                  }}
                >
                  <span style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>{item.label}</span>
                  <span style={{ wordBreak: 'break-all' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}