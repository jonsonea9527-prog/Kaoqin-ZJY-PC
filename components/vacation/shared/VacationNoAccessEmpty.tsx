/** 假期管理：无访问权限空状态（与钉钉空状态样式一致） */
export function VacationNoAccessEmpty() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[480px] py-16">
      <svg
        width="160"
        height="120"
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <circle cx="80" cy="58" r="38" stroke="#B8D4F0" strokeWidth="2" />
        <path
          d="M56 58h48"
          stroke="#B8D4F0"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="80" cy="42" r="10" stroke="#8CB8E8" strokeWidth="2" />
        <path
          d="M66 72c4-8 24-8 28 0"
          stroke="#8CB8E8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="48" y="88" width="64" height="8" rx="4" fill="#E8E8E8" />
        <rect x="58" y="102" width="44" height="6" rx="3" fill="#F0F0F0" />
      </svg>
      <p
        className="mt-6 text-center"
        style={{ fontSize: "14px", color: "#999999", lineHeight: "22px" }}
      >
        您暂无访问权限，请与管理员联系
      </p>
    </div>
  );
}
