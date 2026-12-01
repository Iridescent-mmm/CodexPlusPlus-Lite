// 精简版极简侧栏：5 个清晰固定入口 + 底部 Codex 快捷启动卡 + 明暗/语言切换。
import {
  BarChart3,
  House,
  KeyRound,
  Languages,
  Loader2,
  MessagesSquare,
  Moon,
  Play,
  RotateCcw,
  Settings,
  Square,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { getLanguage, t, toggleLanguage } from "@/i18n";
import type { Theme, ToolEntry } from "./app-types";
import { APP_LOGO_URL } from "./app-shared";
import type { ManagerExtensionPage } from "./extension-manager-pages";
import { type Route, type ToolId } from "./routes";

export type SettingsNavEntry = {
  key: string;
  label: string;
  icon: LucideIcon;
  route: Route;
  sections?: string[];
  group: "app" | "agent" | "tools" | "beta";
  keywords?: string;
};

export function settingsNavEntries(_codexAvailable: boolean): SettingsNavEntry[] {
  return [
    { key: "general", label: t("设置"), icon: Settings, route: "settings", sections: ["app-settings-general"], group: "app" },
  ];
}

export function activeSettingsEntry(_entries: SettingsNavEntry[], _route: Route, _settingsSections: string[]) {
  return "general";
}

export function CustomizeTabs(_props: { route: Route; activeTool: ToolId; onNavigate: (route: Route) => void }) {
  return null;
}

interface LiteNavItem {
  id: Route;
  label: string;
  icon: LucideIcon;
  matches: (route: Route) => boolean;
}

export function AppSidebar({
  route,
  theme,
  version,
  onNavigate,
  onToggleTheme,
  codexRun,
}: {
  setupSlotRef?: (element: HTMLDivElement | null) => void;
  extensionPages?: ManagerExtensionPage[];
  activeExtensionKey?: string | null;
  onOpenExtensionPage?: (key: string) => void;
  codexRun: {
    running: boolean;
    unattached: boolean;
    busy: boolean;
    unavailableReason: string | null;
    onStart: () => void;
    onStop: () => void;
    onRestart: () => void;
  };
  claudeRun?: {
    running: boolean;
    busy: boolean;
    unavailableReason: string | null;
    onStart: () => void;
    onStop: () => void;
  };
  tools: ToolEntry[];
  activeTool: ToolId;
  route: Route;
  theme: Theme;
  version: string;
  onOpenAgent: (toolId: ToolId, destination?: Route) => void;
  onNavigate: (route: Route) => void;
  onToggleTheme: () => void;
  onOpenPalette?: () => void;
  pendingUpdateVersion?: string | null;
  pendingUpdateReady?: boolean;
  pendingUpdateProgress?: number | null;
  onOpenUpdate?: () => void;
  settingsSections?: string[];
  onOpenSettings?: (route: Route, sections?: string[]) => void;
  onExitSettings?: () => void;
}) {
  const navItems: LiteNavItem[] = [
    {
      id: "home",
      label: t("快速开始"),
      icon: House,
      matches: (r) => r === "home",
    },
    {
      id: "relay",
      label: t("账号与模型"),
      icon: KeyRound,
      matches: (r) => r === "relay" || r === "gatewayProviders" || r === "gateway" || r === "gatewayRouting",
    },
    {
      id: "sessions",
      label: t("会话记录"),
      icon: MessagesSquare,
      matches: (r) => r === "sessions",
    },
    {
      id: "gatewayUsage",
      label: t("用量统计"),
      icon: BarChart3,
      matches: (r) => r === "gatewayUsage" || r === "requestLog",
    },
    {
      id: "settings",
      label: t("设置"),
      icon: Settings,
      matches: (r) => r === "settings" || r === "agentSettings" || r === "agentCache" || r === "enhance",
    },
  ];

  const statusTone = codexRun.running
    ? (codexRun.unattached ? "is-warn" : "is-ok")
    : "";
  const statusText = codexRun.running
    ? (codexRun.unattached ? t("Codex 未挂载") : t("Codex 运行中"))
    : t("Codex 未运行");
  const primaryLabel = codexRun.running
    ? (codexRun.unattached ? t("重启并挂载") : t("重启"))
    : t("启动 Codex");
  const isEn = getLanguage() === "en";

  return (
    <aside className="side lite-side">
      <div aria-hidden="true" className="cx-titlebar-drag" data-tauri-drag-region />

      <div className="lite-brand">
        <img alt="Codex++ Lite" className="lite-brand-logo" src={APP_LOGO_URL} />
        <div className="lite-brand-meta">
          <div className="lite-brand-title">
            <span>Codex++</span>
            <span className="lite-brand-badge">Lite</span>
          </div>
          <span className="lite-brand-sub">
            {version ? `v${version} · ${t("精简版")}` : t("精简版")}
          </span>
        </div>
      </div>

      <nav aria-label={t("主导航")} className="lite-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.matches(route);
          return (
            <button
              aria-current={active ? "page" : undefined}
              className={`lite-nav-item${active ? " active" : ""}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              type="button"
            >
              <Icon aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="lite-codex-card">
        <div className="lite-codex-head">
          <span className="lite-codex-status" title={codexRun.unavailableReason ?? statusText}>
            <i aria-hidden="true" className={`lite-status-dot ${statusTone}`.trim()} />
            <span>{statusText}</span>
          </span>
        </div>
        <div className="lite-codex-actions">
          <button
            className={codexRun.running ? "cx-secondary" : "cx-primary"}
            disabled={codexRun.busy || Boolean(codexRun.unavailableReason)}
            onClick={() => (codexRun.running ? codexRun.onRestart() : codexRun.onStart())}
            title={codexRun.unavailableReason ?? primaryLabel}
            type="button"
          >
            {codexRun.busy ? (
              <Loader2 className="animate-spin" />
            ) : codexRun.running ? (
              <RotateCcw />
            ) : (
              <Play />
            )}
            <span>{primaryLabel}</span>
          </button>
          {codexRun.running ? (
            <button
              aria-label={t("停止 Codex")}
              className="cx-secondary lite-codex-stop"
              disabled={codexRun.busy}
              onClick={codexRun.onStop}
              title={t("停止 Codex")}
              type="button"
            >
              <Square />
            </button>
          ) : null}
        </div>
      </div>

      <div className="lite-side-foot">
        <button
          className="lite-side-tool"
          onClick={onToggleTheme}
          title={theme === "dark" ? t("切换到浅色") : t("切换到深色")}
          type="button"
        >
          {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          <span>{theme === "dark" ? t("浅色") : t("深色")}</span>
        </button>
        <button
          className="lite-side-tool"
          onClick={() => void toggleLanguage()}
          title={isEn ? t("切换到中文") : t("切换到英文")}
          type="button"
        >
          <Languages aria-hidden="true" />
          <span>{isEn ? "中文" : "EN"}</span>
        </button>
      </div>
    </aside>
  );
}
