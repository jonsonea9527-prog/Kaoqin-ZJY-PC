const moduleCards = [
  {
    title: "工作台",
    desc: "统一入口，承载考勤、文档和协作工作流。",
    iconText: "台",
    points: ["支持全屏展示", "跟随主题渐变", "与侧边栏联动"],
    launchMenu: "workspace",
  },
  {
    title: "考勤管理",
    desc: "围绕请假、加班、补卡等核心考勤场景构建。",
    iconText: "勤",
    points: ["考勤规则管理", "审批流程管理", "多页面联动"],
    launchMenu: "attendance",
  },
  {
    title: "文档中心",
    desc: "支持文档标签页打开、切换与关闭。",
    iconText: "文",
    points: ["多文档并行", "目录页与文档页切换", "侧边栏快速触达"],
    launchMenu: "doc",
  },
];

const parsedPageFiles = [
  "components/PayslipPage.tsx",
  "components/VacationPage.tsx",
  "components/HelpDocumentPage.tsx",
  "components/DocumentHelpPage.tsx",
  "components/NoAccessPage.tsx",
  "components/oa/OAApprovalManagementPage.tsx",
  "components/vacation/pages/LeaveRulesPage.tsx",
  "components/vacation/pages/LeaveRecordQueryPage.tsx",
  "components/vacation/pages/LeaveStatisticsReportPage.tsx",
  "components/vacation/pages/SystemLogPage.tsx",
  "components/schedule-enhanced/schedule/SchedulePage.tsx",
  "components/schedule-enhanced/shift/ShiftManagementPage.tsx",
  "components/schedule-enhanced/report/ScheduleReportPage.tsx",
];

export function ProjectPreviewPage() {
  const buildMainAppUrl = (menu?: string) => {
    if (typeof window === "undefined") {
      return "/";
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("preview");
    if (menu) {
      url.searchParams.set("menu", menu);
    }
    return url.toString();
  };

  const openMainApp = () => {
    window.location.href = buildMainAppUrl();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-sky-50 to-indigo-100 p-8 text-slate-800">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-2xl border border-white/60 bg-white/80 p-8 shadow-sm backdrop-blur">
          <p className="text-sm font-medium text-violet-600">考勤管理应用（PC 端）</p>
          <h1 className="mt-2 text-3xl font-bold">项目结构预览页</h1>
          <p className="mt-3 max-w-3xl text-sm text-slate-600">
            已根据 `App.tsx` 入口解析：应用由顶部栏、侧边栏和工作区构成，支持多模块切换（工作台 / 考勤 / 文档）以及主题色、全屏态和文档标签管理。
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={openMainApp}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-700"
            >
              进入主应用
            </button>
            <code className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">
              当前为预览模式: ?preview=1
            </code>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {moduleCards.map((card) => {
            return (
              <section key={card.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                  <span className="text-sm font-semibold">{card.iconText}</span>
                </div>
                <h2 className="text-lg font-semibold">{card.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{card.desc}</p>
                <ul className="mt-3 space-y-1 text-sm text-slate-700">
                  {card.points.map((point) => (
                    <li key={point}>- {point}</li>
                  ))}
                </ul>
                <a
                  href={buildMainAppUrl(card.launchMenu)}
                  className="mt-4 inline-flex rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm text-violet-700 transition hover:bg-violet-100"
                >
                  进入该模块
                </a>
              </section>
            );
          })}
        </div>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">已解析页面文件（自动化清单）</h2>
          <p className="mt-2 text-sm text-slate-600">
            以下是本次从项目中识别到的核心页面组件，便于验收范围确认与后续联调。
          </p>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {parsedPageFiles.map((file) => (
              <code
                key={file}
                className="block rounded bg-slate-50 px-3 py-2 text-xs text-slate-700"
              >
                {file}
              </code>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={buildMainAppUrl("attendance") + "&view=attendance-group"}
              className="inline-flex rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm text-sky-700 transition hover:bg-sky-100"
            >
              直达：考勤组管理（截图页）
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
