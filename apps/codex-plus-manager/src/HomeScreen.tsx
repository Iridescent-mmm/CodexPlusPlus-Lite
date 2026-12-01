// 精简版新手首页：Codex 一键启停 + 3 步新手上手引导 + 核心状态概览 + 常见新手答疑。
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  KeyRound,
  Loader2,
  MessagesSquare,
  Play,
  RotateCcw,
  Square,
  Terminal,
} from "lucide-react";
import { useGatewayPayload, useTodayUsage } from "./hub-shared";
import { costText, formatTokens, providerEnabled } from "./gateway-model";
import { t, tf } from "@/i18n";
import type { Actions, AutoTakeoverResult, BackendSettings, OverviewResult, ToolEntry } from "./app-types";
import { ToggleVisual } from "./app-shared";
import type { Route, ToolId } from "./routes";

export function HomeScreen({
  actions,
  tools,
  overview,
  settingsForm,
  sessionCount,
  codexRunning,
  codexUnattached = false,
  launchPending,
  onLaunchCodex,
  onStopCodex,
  onNavigate,
  autoTakeoverOn,
}: {
  actions: Actions;
  tools: ToolEntry[];
  overview: OverviewResult | null;
  settingsForm: BackendSettings;
  sessionCount: number | null;
  codexRunning: boolean;
  codexUnattached?: boolean;
  launchPending: boolean;
  onLaunchCodex: () => void;
  onStopCodex: () => void;
  onNavigate: (route: Route) => void;
  onOpenAgent?: (agent: ToolId, destination?: Route) => void;
  autoTakeover?: AutoTakeoverResult | null;
  autoTakeoverOn: boolean | null;
  watcherEnabled?: boolean | null;
}) {
  const gateway = useGatewayPayload(10_000);
  const usage = useTodayUsage();

  const codexTool = tools.find((entry) => entry.id === "codex");
  const codexInstalled = overview ? overview.codex_app.status === "found" : true;
  const connectedAgents = new Set(
    (gateway?.agents ?? []).filter((agent) => agent.enabled).map((agent) => agent.agent as string),
  );
  const viaGateway = connectedAgents.has("codex");
  const pool = gateway?.pool ?? [];
  const codexExclude = new Set(gateway?.gateway.bindings?.codex?.poolExclude ?? []);
  const enabledPoolCount = pool.filter((entry) => providerEnabled(entry) && !codexExclude.has(entry.id)).length;
  const directProfiles = (settingsForm.relayProfiles ?? []).filter((p) => p.relayMode !== "aggregate");
  const hasConfiguredProvider = viaGateway
    ? enabledPoolCount > 0
    : Boolean(codexTool?.activeRelayName || directProfiles.length > 0);

  const activeModeSummary = viaGateway
    ? (enabledPoolCount > 0
      ? tf("聚合模式 · 已启用 {0} 个模型源", [enabledPoolCount])
      : t("聚合模式 · 尚未启用模型源"))
    : codexTool?.activeRelayName
      ? tf("直连模式 · 当前使用：{0}", [codexTool.activeRelayName])
      : t("直连模式 · 使用官方默认配置");

  const statusPillClass = !codexInstalled
    ? "is-warn"
    : codexRunning
      ? (codexUnattached ? "is-warn" : "is-ok")
      : "";
  const statusLabel = !codexInstalled
    ? t("未检测到 Codex")
    : codexRunning
      ? (codexUnattached ? t("运行中（未挂载配置）") : t("运行中"))
      : t("未运行");

  const primaryButtonText = codexRunning
    ? (codexUnattached ? t("重启并应用配置") : t("重启 Codex"))
    : t("启动 Codex");

  const totalTokens = usage ? (usage.totals.inputTokens ?? 0) + (usage.totals.outputTokens ?? 0) : 0;
  const totalCost = usage ? costText(usage.costs) : "";

  return (
    <div className="lite-home">
      {/* 1. 顶部主控卡片：一目了然的状态与大号启动按钮 */}
      <section className="lite-hero">
        <div className="lite-hero-main">
          <div className="lite-hero-info">
            <div className={`lite-hero-icon${codexRunning && !codexUnattached ? " is-running" : ""}`}>
              <Terminal aria-hidden="true" />
            </div>
            <div className="lite-hero-text">
              <div className="lite-hero-title-row">
                <h2>{t("Codex 桌面端")}</h2>
                <span className={`lite-pill ${statusPillClass}`.trim()}>
                  <i
                    aria-hidden="true"
                    className={`lite-status-dot ${codexRunning ? (codexUnattached ? "is-warn" : "is-ok") : ""}`.trim()}
                  />
                  {statusLabel}
                </span>
              </div>
              <p className="lite-hero-sub">
                {!codexInstalled
                  ? t("还没有检测到官方 Codex 客户端，请先安装或在「设置 → Codex 应用」中手动指定路径。")
                  : activeModeSummary}
              </p>
            </div>
          </div>

          <div className="lite-hero-actions">
            {!codexInstalled ? (
              <button className="cx-primary" onClick={() => onNavigate("settings")} type="button">
                <span>{t("去指定 Codex 路径")}</span>
                <ArrowRight aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  className="cx-primary"
                  disabled={launchPending}
                  onClick={onLaunchCodex}
                  type="button"
                >
                  {launchPending ? (
                    <Loader2 className="animate-spin" />
                  ) : codexRunning ? (
                    <RotateCcw />
                  ) : (
                    <Play />
                  )}
                  <span>{primaryButtonText}</span>
                </button>
                {codexRunning ? (
                  <button
                    className="cx-secondary"
                    disabled={launchPending}
                    onClick={onStopCodex}
                    type="button"
                  >
                    <Square />
                    <span>{t("停止")}</span>
                  </button>
                ) : null}
              </>
            )}
          </div>
        </div>

        <div className="lite-hero-foot">
          <div className="lite-hero-foot-text">
            <strong>{t("自动接管 Codex")}</strong>
            <span>{t("开启后，平时直接从桌面或开始菜单打开官方 Codex，也会自动应用这里的模型与账号配置。")}</span>
          </div>
          <label className="switch-row compact relay-master-switch relay-master-switch-compact">
            <input
              aria-label={t("自动接管 Codex")}
              checked={autoTakeoverOn === true}
              disabled={autoTakeoverOn === null}
              onChange={(event) => void actions.setAutoTakeover(event.currentTarget.checked)}
              type="checkbox"
            />
            <ToggleVisual />
          </label>
        </div>
      </section>

      {/* 2. 新手 3 步快速上手 */}
      <section>
        <div className="lite-section-head">
          <h3>{t("三步快速上手")}</h3>
          <span>{t("按顺序完成即可开始用 Codex 写代码")}</span>
        </div>
        <div className="lite-steps">
          <div className={`lite-step-card${codexInstalled ? " is-done" : ""}`}>
            <div className="lite-step-top">
              <span className="lite-step-num">{codexInstalled ? <Check size={14} /> : "1"}</span>
              <span className="lite-step-state">{codexInstalled ? t("已就绪") : t("待设置")}</span>
            </div>
            <div className="lite-step-body">
              <strong>{t("确认安装 Codex 桌面端")}</strong>
              <p>
                {codexInstalled
                  ? t("已自动找到本机 Codex 桌面端，无需额外修改原版安装文件。")
                  : t("未自动找到安装目录，如果你装在自定义文件夹，点下方按钮选一下即可。")}
              </p>
            </div>
            <button className="cx-secondary lite-step-btn" onClick={() => onNavigate("settings")} type="button">
              {codexInstalled ? t("查看应用路径") : t("选择 Codex 路径")}
            </button>
          </div>

          <div className={`lite-step-card${hasConfiguredProvider ? " is-done" : ""}`}>
            <div className="lite-step-top">
              <span className="lite-step-num">{hasConfiguredProvider ? <Check size={14} /> : "2"}</span>
              <span className="lite-step-state">{hasConfiguredProvider ? t("已配置") : t("推荐配置")}</span>
            </div>
            <div className="lite-step-body">
              <strong>{t("配置账号或 API 模型源")}</strong>
              <p>{t("支持直接登录官方 ChatGPT 账号，也支持填 OpenAI、DeepSeek、Kimi、智谱等第三方 API Key。")}</p>
            </div>
            <button className="cx-secondary lite-step-btn" onClick={() => onNavigate("relay")} type="button">
              {hasConfiguredProvider ? t("管理账号与模型") : t("去添加账号 / API")}
            </button>
          </div>

          <div className={`lite-step-card${codexRunning && !codexUnattached ? " is-done" : ""}`}>
            <div className="lite-step-top">
              <span className="lite-step-num">{codexRunning && !codexUnattached ? <Check size={14} /> : "3"}</span>
              <span className="lite-step-state">{codexRunning && !codexUnattached ? t("运行中") : t("最后一步")}</span>
            </div>
            <div className="lite-step-body">
              <strong>{t("一键启动 Codex")}</strong>
              <p>{t("以后切换了账号或 API 模型源，只需点一次「重启 Codex」即可立刻生效。")}</p>
            </div>
            <button
              className="cx-secondary lite-step-btn"
              disabled={!codexInstalled || launchPending}
              onClick={onLaunchCodex}
              type="button"
            >
              {primaryButtonText}
            </button>
          </div>
        </div>
      </section>

      {/* 3. 核心数据快捷入口 */}
      <section>
        <div className="lite-section-head">
          <h3>{t("常用功能")}</h3>
        </div>
        <div className="lite-stats-grid">
          <button className="lite-stat-card" onClick={() => onNavigate("relay")} type="button">
            <div className="lite-stat-head">
              <span>{t("账号与模型")}</span>
              <KeyRound aria-hidden="true" />
            </div>
            <div className="lite-stat-val">
              {viaGateway ? t("多源聚合") : (codexTool?.activeRelayName || t("官方直连"))}
            </div>
            <span className="lite-stat-sub">
              {tf("已保存 {0} 个直连配置 · 点此切换或测试", [directProfiles.length])}
            </span>
          </button>

          <button className="lite-stat-card" onClick={() => onNavigate("gatewayUsage")} type="button">
            <div className="lite-stat-head">
              <span>{t("今日用量")}</span>
              <BarChart3 aria-hidden="true" />
            </div>
            <div className="lite-stat-val">
              {totalTokens > 0 ? formatTokens(totalTokens) : t("暂无记录")}
            </div>
            <span className="lite-stat-sub">
              {totalTokens > 0
                ? (totalCost ? tf("估算费用 {0} · 查看明细", [totalCost]) : t("查看今日 Token 与请求明细"))
                : t("查看 Token 统计与请求记录")}
            </span>
          </button>

          <button className="lite-stat-card" onClick={() => onNavigate("sessions")} type="button">
            <div className="lite-stat-head">
              <span>{t("本地会话")}</span>
              <MessagesSquare aria-hidden="true" />
            </div>
            <div className="lite-stat-val">
              {sessionCount !== null ? tf("{0} 条会话", [sessionCount]) : t("点击查看")}
            </div>
            <span className="lite-stat-sub">{t("按项目搜索、导出 Markdown 或安全清理")}</span>
          </button>
        </div>
      </section>

      {/* 4. 新手常见问题 */}
      <section>
        <div className="lite-section-head">
          <h3>{t("新手小贴士")}</h3>
        </div>
        <div className="lite-faq-card">
          <details className="lite-faq-item">
            <summary>
              <span>{t("官方账号登录和第三方 API Key 有什么区别？")}</span>
              <ChevronDown size={15} />
            </summary>
            <p>
              {t("如果你有 ChatGPT Plus / Pro / Team 订阅，选「官方登录」最省心，直接消耗官方额度；如果你想用 DeepSeek、Kimi、智谱或第三方中转站，只需在「账号与模型」里新建一个 API 配置并填入 Key 即可，不需要登录官方账号。")}
            </p>
          </details>
          <details className="lite-faq-item">
            <summary>
              <span>{t("切换模型或改完配置后，为什么 Codex 里没变化？")}</span>
              <ChevronDown size={15} />
            </summary>
            <p>
              {t("Codex 桌面端只在启动时读取配置文件。修改账号、模型或设置后，点一下本页或左下角的「重启 Codex」按钮即可生效。")}
            </p>
          </details>
          <details className="lite-faq-item">
            <summary>
              <span>{t("我的 API Key 和会话数据安全吗？")}</span>
              <ChevronDown size={15} />
            </summary>
            <p>
              {t("安全。所有 API Key、配置与会话记录仅保存在你的本机目录（~/.codex 与本地状态目录），不会上传到任何第三方服务器。")}
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
