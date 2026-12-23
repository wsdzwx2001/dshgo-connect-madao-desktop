# dshgo-connect-madao-desktop

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](https://github.com/the-shop/mitnc/blob/main/LICENSE)

把华为云 **码道（CodeArts Agent）** 接入 **桌面端 DSH**：本机 OpenAI 兼容桥 + 原生侧栏面板 + 输入框下方状态条。

它是 [dshgo-connect-madao 0.4.1](https://www.npmjs.com/package/dshgo-connect-madao/v/0.4.1) 的桌面端适配版：桥接与模型同步逻辑沿用原版，界面从 dsh-go 专用的 `ctx.dshGo` 面板改成了 DSH Desktop 的原生插槽（`sidebar.panellist`、`main`、`conversation.composer.dock`）。

## 环境

- DSH Desktop 0.3.x（在 **0.3.0-rc.4** 上验证）
- Node.js ≥ 22

## 安装

在 DSH 的「插件」页添加本地插件，选择本目录；或者用 CLI：

```sh
dsh plugin --profile desktop add ./dshgo-connect-madao-desktop
```

安装后如果提示需要重启，重启 DSH Desktop 一次。

## 使用

- 侧栏会出现 **码道 CodeArts** 面板入口；主面板分为「连接与模型」和「凭证设置」两个页签。
- 输入框下方有一条状态条（码道 就绪 / 码道 未就绪 / 码道 可签到……），点击它可直接打开主面板。
- **填写凭证**：在「凭证设置」填华为云 IAM 的 AK/SK，点「保存并验证」。也可以设置环境变量 `MADAO_AK` / `MADAO_SK`，或写 `~/.config/dshgo-connect-madao/credentials.json`（ak / sk 两个字段，权限 600）。
- **模型**：模型清单、上下文、输出上限、图片能力和倍率全部从网关实时拉取。新拉到的模型 **默认全部关闭**：在面板点「启用」后才会出现在模型选择器里；全部停用会移除 `madao-go` provider。
- **思考档位**：完全按网关 `/v1/model/thinking-variants` 的实时声明；声明为空数组的模型没有思考档。
- **连接与自检**：「测试连接」会跑凭证 / 密钥协商 / 模型清单（硬步骤）和额度 / 签到（软步骤）；「同步模型」会重新拉取网关清单。
- **每日签到**：默认自动领取；面板上可用开关关闭自动签到，关闭后仍可「立即签到」。
- 支持流式、非流式、工具调用、图片与 usage 透传；点停止会取消上游请求。

## 数据与兼容

- 数据目录沿用原版：`~/.config/dshgo-connect-madao/`（`models.json`、`settings.json`、`models-cache.json`、`credentials.json`），从 dsh-go 版升级不需要重新配置。
- 模型 provider 的 id 仍是 `madao-go`，显示名为「码道 CodeArts」；本机桥仍只监听 `127.0.0.1:8766`，路径为 `/v1`。
- 桌面端界面通过同源 `GET /dshgo-connect-madao-desktop/api/status` 与 `POST /dshgo-connect-madao-desktop/api/action` 读取状态 / 执行操作。该路由由本插件的 Host 半部注册在 DSH WebServer 上，要求已鉴权的 owner Peer；页面不接触凭证。
- 源码里仍保留原版的 `ctx.inject(['dshGo'], …)` 面板分支（dsh-go 提供该服务时才会启用）；桌面端不会走到它。

## 排障

- 出问题先看「凭证设置」页的「最近错误」和「自检结果」。
- 确认 Web API 已注册：用当前 DSH Web GUI 的端口访问 `http://127.0.0.1:<port>/dshgo-connect-madao-desktop/api/ping`（匿名、只读）。返回 `statusPolls` 大于 0 表示桌面端页面正在读取状态；`/status` 和 `/action` 需要已登录的 owner Peer。
- 桥接端口被占用：换端口可在插件行的 `config` 里设置 `port`（同时会自动写进 provider 的 baseURL）。
- 模型没出现在选择器里：确认至少启用了一个模型；保存凭证或点「同步模型」会触发 provider 重写；仍不行请重启 DSH Desktop 再试。
- 卸载：在插件页移除，或 `dsh plugin --profile desktop remove dshgo-connect-madao-desktop`；选择器中残留的「码道 CodeArts」在「设置 → 模型」里删 `madao-go` provider。

## 许可

本项目采用 [MIT + NO CLAUDE License (MITNC-1.0)](https://github.com/the-shop/mitnc/blob/main/LICENSE)：
对除 Anthropic, PBC 及其关联方以外的所有人提供 MIT 式许可。该许可证属于 source-available，
不是 OSI 认可的开源许可证。
