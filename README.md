# Codex++ Lite（精简版）

面向新手的 **Codex 桌面端轻量管理工具**：去除繁杂的非核心页面与多余干扰，只保留核心能力，并重构为简单直观的 5 入口界面布局。

---

## 出处、来源与原作者声明（Upstream & Attribution）

- **上游原项目**：[BigPizzaV3/CodexPlusPlus](https://github.com/BigPizzaV3/CodexPlusPlus)（基于 `v2.9.1`）
- **原作者与版权归属**：**BigPizzaV3** 及 `CodexPlusPlus` 全部贡献者（`Copyright © 2026 BigPizzaV3`）
- **开源许可证**：本派生精简版严格遵循上游项目的 **[GNU Affero General Public License v3.0 (AGPL-3.0-only)](LICENSE)** 开源协议；第三方素材与组件声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

> 本项目为基于原版 `CodexPlusPlus` 的个人精简二开归档版本，非 OpenAI、ChatGPT、Codex 或 BigPizzaV3 官方发布。

---

## 与原版的主要改动

### 1. 界面重构：固定 5 大核心入口，新手即开即用
左侧导航栏固定不变，不再因进入设置或切换 Agent 而变形：
1. **快速开始**：Codex 运行状态、大号「启动 / 重启 / 停止」按钮、自动接管开关、3 步新手上手引导及常见答疑。
2. **账号与模型**：专注 Codex 的官方 ChatGPT 登录与第三方 API Key 管理（直连 / 聚合切换），顶部附带新手操作提示。
3. **会话记录**：按项目查看本地 Codex 历史对话，支持搜索、导出 Markdown、批量清理与移动目录。
4. **用量统计**：查看 Token 消耗、估算费用与请求记录。
5. **设置**：单页 4 标签分区（常规与外观 / Codex 应用 / 缓存清理 / 日志与关于），集成原项目出处声明与日志诊断。

### 2. 精简模块与关闭远端推荐拉取
- 移除 `site/`、`services/`、`apps/codex-plus-mobile-relay/` 及非核心多 Agent / 社区扩展市场 / 桌宠 / 皮肤 / 远程控制 / 机器人等复杂页面入口。
- 禁用 `crates/codex-plus-core/src/ads.rs`、`load_ads` 命令与渲染端注入脚本的远端列表拉取，清理预设中的多余参数与自动覆盖更新弹窗。

---

## 本地开发与单文件打包

环境要求：Node.js 20+、Rust 1.85+。

```bash
# 1. 安装依赖并构建前端
cd apps/codex-plus-manager
npm ci
npm run check
npm run vite:build

# 2. 编译单文件 Windows 可执行程序（内嵌前端产物）
cd ../..
cargo build --release --bin codex-plus-plus
```

编译产物位于 `target/release/codex-plus-plus.exe`。

---

## 致谢

再次感谢原作者 **[BigPizzaV3](https://github.com/BigPizzaV3)** 以及所有为 [CodexPlusPlus](https://github.com/BigPizzaV3/CodexPlusPlus) 做出贡献的开发者。
