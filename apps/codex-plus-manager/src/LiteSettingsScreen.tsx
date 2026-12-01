// 精简版统一设置页：单页 4 个直观分类标签，不再劫持侧栏，新手一看就懂。
import {
  AppWindow,
  Download,
  FileText,
  Info,
  Languages,
  Settings,
  Trash2,
  Upload,
} from "lucide-react";
import { lazy, Suspense, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { getLanguage, t, toggleLanguage } from "@/i18n";
import type { ThemePreference } from "./theme-mode";
import { AppSelect, type AppSelectOption } from "./AppSelect";
import { DisplaySettings } from "./DisplaySettings";
import { CxCard, CxRow, CxSection } from "./cx-layout";
import { APP_LOGO_URL, SettingsAutoSave } from "./app-shared";
import { AgentSettingsScreen, MaintenanceScreen, AboutScreen } from "./SettingsScreens";
import type {
  Actions,
  AutoTakeoverResult,
  BackendSettings,
  DiagnosticsResult,
  LogsResult,
  OverviewResult,
  SettingsResult,
  Theme,
  WatcherResult,
} from "./app-types";

const AgentCachePanel = lazy(() => import("./agent-cache").then((m) => ({ default: m.AgentCachePanel })));

export type LiteSettingsTab = "general" | "codex" | "cache" | "about";

export function LiteSettingsScreen({
  initialTab = "general",
  dirty,
  form,
  onFormChange,
  settings,
  overview,
  watcher,
  autoTakeover,
  launchPending,
  launchForm,
  onLaunchFormChange,
  theme,
  themePreference,
  logs,
  diagnostics,
  actions,
}: {
  initialTab?: LiteSettingsTab;
  dirty: boolean;
  form: BackendSettings;
  onFormChange: Dispatch<SetStateAction<BackendSettings>>;
  settings: SettingsResult | null;
  overview: OverviewResult | null;
  watcher: WatcherResult | null;
  autoTakeover: AutoTakeoverResult | null;
  launchPending: boolean;
  launchForm: { appPath: string; debugPort: string; helperPort: string };
  onLaunchFormChange: (next: { appPath: string; debugPort: string; helperPort: string }) => void;
  theme: Theme;
  themePreference: ThemePreference;
  logs: LogsResult | null;
  diagnostics: DiagnosticsResult | null;
  actions: Actions;
}) {
  const [tab, setTab] = useState<LiteSettingsTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (tab === "codex") {
      void actions.refreshAutoTakeover();
    } else if (tab === "about") {
      void actions.refreshLogs();
      void actions.refreshDiagnostics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const themeOptions: AppSelectOption<ThemePreference>[] = [
    { value: "system", label: t("跟随系统") },
    { value: "light", label: t("浅色") },
    { value: "dark", label: t("深色") },
  ];

  const isEn = getLanguage() === "en";
  const settingsPath = settings?.settings_path ?? "";

  return (
    <div className="lite-settings-wrap">
      <div className="lite-settings-tabs" role="tablist" aria-label={t("设置分类")}>
        <button
          className="lite-settings-tab"
          data-active={tab === "general"}
          onClick={() => setTab("general")}
          role="tab"
          aria-selected={tab === "general"}
          type="button"
        >
          <Settings aria-hidden="true" />
          <span>{t("常规与外观")}</span>
        </button>
        <button
          className="lite-settings-tab"
          data-active={tab === "codex"}
          onClick={() => setTab("codex")}
          role="tab"
          aria-selected={tab === "codex"}
          type="button"
        >
          <AppWindow aria-hidden="true" />
          <span>{t("Codex 应用")}</span>
        </button>
        <button
          className="lite-settings-tab"
          data-active={tab === "cache"}
          onClick={() => setTab("cache")}
          role="tab"
          aria-selected={tab === "cache"}
          type="button"
        >
          <Trash2 aria-hidden="true" />
          <span>{t("缓存清理")}</span>
        </button>
        <button
          className="lite-settings-tab"
          data-active={tab === "about"}
          onClick={() => setTab("about")}
          role="tab"
          aria-selected={tab === "about"}
          type="button"
        >
          <Info aria-hidden="true" />
          <span>{t("日志与关于")}</span>
        </button>
      </div>

      <SettingsAutoSave className="cx-set-autosave" dirty={dirty} form={form} actions={actions} />

      {tab === "general" ? (
        <div className="settings-page">
          <div className="sectioned-body">
            <CxSection title={t("外观与语言")}>
              <CxCard>
                <CxRow
                  title={t("界面主题")}
                  detail={
                    themePreference === "system"
                      ? `${t("跟随系统外观，当前为")}${theme === "dark" ? t("深色") : t("浅色")}${t("模式。")}`
                      : `${t("当前为")}${theme === "dark" ? t("深色") : t("浅色")}${t("模式。")}`
                  }
                >
                  <AppSelect
                    ariaLabel={t("界面主题")}
                    className="cx-set-select"
                    onChange={(value) => actions.setThemePreference(value)}
                    options={themeOptions}
                    size="sm"
                    value={themePreference}
                  />
                </CxRow>
                <CxRow
                  title={t("界面语言")}
                  detail={isEn ? "English" : "简体中文"}
                >
                  <button
                    className="cx-secondary"
                    onClick={() => void toggleLanguage()}
                    type="button"
                  >
                    <Languages aria-hidden="true" />
                    <span>{isEn ? "切换到中文" : "Switch to English"}</span>
                  </button>
                </CxRow>
                <DisplaySettings />
              </CxCard>
            </CxSection>

            <CxSection title={t("配置备份与迁移")}>
              <CxCard>
                <CxRow
                  title={t("导出配置")}
                  detail={t("导出当前供应商与设置（含 API Key，请妥善保管）")}
                >
                  <button className="cx-secondary" onClick={() => void actions.exportSettings()} type="button">
                    <Upload aria-hidden="true" />
                    <span>{t("导出")}</span>
                  </button>
                </CxRow>
                <CxRow
                  title={t("导入配置")}
                  detail={t("从备份文件恢复你的账号与模型配置")}
                >
                  <button className="cx-secondary" onClick={() => void actions.importSettings()} type="button">
                    <Download aria-hidden="true" />
                    <span>{t("导入")}</span>
                  </button>
                </CxRow>
                {settingsPath ? (
                  <CxRow
                    title={t("配置文件路径")}
                    detail={<code className="cx-set-path" title={settingsPath}>{settingsPath}</code>}
                  >
                    <button className="cx-secondary" onClick={() => void actions.chooseSettingsPath()} type="button">
                      {t("更改…")}
                    </button>
                  </CxRow>
                ) : null}
              </CxCard>
            </CxSection>
          </div>
        </div>
      ) : null}

      {tab === "codex" ? (
        <div className="settings-page codex-settings-page">
          <div className="sectioned-body">
            <MaintenanceScreen
              overview={overview}
              launchPending={launchPending}
              watcher={watcher}
              autoTakeover={autoTakeover}
              settings={settings}
              launchForm={launchForm}
              onLaunchFormChange={onLaunchFormChange}
              actions={actions}
              advanced={(
                <AgentSettingsScreen
                  dirty={dirty}
                  form={form}
                  onFormChange={onFormChange}
                  actions={actions}
                />
              )}
            />
          </div>
        </div>
      ) : null}

      {tab === "cache" ? (
        <Suspense fallback={<p style={{ color: "hsl(var(--muted-foreground))", fontSize: 13 }}>{t("正在扫描缓存…")}</p>}>
          <AgentCachePanel />
        </Suspense>
      ) : null}

      {tab === "about" ? (
        <div className="settings-page">
          <div className="sectioned-body">
            <CxSection title={t("关于 Codex++ Lite")}>
              <CxCard>
                <div className="lite-about-hero">
                  <img alt="Codex++ Lite" src={APP_LOGO_URL} />
                  <div>
                    <h3>Codex++ Lite {overview?.current_version ? `v${overview.current_version}` : ""}</h3>
                    <p>
                      {t("面向新手的轻量版 Codex 桌面管理工具：界面清爽直观，仅保留核心的 Codex 启动、账号与模型管理、会话管理与用量统计。")}
                    </p>
                  </div>
                </div>
                <CxRow
                  title={t("原项目出处与作者")}
                  detail={t("基于 BigPizzaV3/CodexPlusPlus (https://github.com/BigPizzaV3/CodexPlusPlus) 精简重构，原作者为 BigPizzaV3 及其贡献者，遵循 GNU AGPL-3.0 开源协议。")}
                >
                  <FileText size={16} style={{ opacity: 0.6 }} />
                </CxRow>
              </CxCard>
            </CxSection>

            <AboutScreen
              sections={["app-settings-logs", "app-settings-diagnostics"]}
              form={form}
              onFormChange={onFormChange}
              overview={overview}
              update={null}
              updateDownload={null}
              updateInstallProgress={{ active: false, percent: 0, message: "" }}
              logs={logs}
              diagnostics={diagnostics}
              actions={actions}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
