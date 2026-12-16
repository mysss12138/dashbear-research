<div align="center">

<img src="desktop/assets/dashbear.png" width="88" alt="DashBear 白熊">

# DashBear Research

**让 AI 记住你的工作，让你看清每一步。换 Agent、换会话，也能接着做。**

[快速上手](#快速上手) · [能做什么](#能做什么) · [科研插件](#科研插件预告) · [使用文档](docs/README.md) · [Apache-2.0](LICENSE)

</div>

DashBear 是你和 AI 共用的本地科研工作台。它把**做过什么、为什么这样做、证据在哪里、下一步做什么**留在项目里。你可以直接查看报告和文件，指出需要修正的地方，再让任意已接入的 Agent 从这里继续。

昨天用 Codex 清洗数据，今天想换 Claude Code 复核？在同一项目里新建会话，就可以这样问。

> 继续上次的夜间温差分析。先告诉我哪些观测日被排除了，列出依据，等我确认后再复算。

新 Agent 可以读取上次的任务报告、筛选规则和进展。你和它看的是同一份工作记录，无需翻找旧聊天或重新交代背景。

![DashBear 任务工作台，左侧列出课题任务，中间展示夜间温差分析报告，右侧切换报告和定位章节](docs/images/workbench.png)

*工作台实拍，图中的研究项目和数据均为虚构。*

## 快速上手

### 推荐让 AI 帮你安装

在能操作本机文件和终端的 AI 客户端里，复制下面这段话。把最后一行的客户端名称换成你正在用的 AI。

```text
请帮我安装 DashBear Research 并连接到我使用的 AI。
仓库是 https://github.com/Lin-zhijie/dashbear-research
如果已下载，请直接使用本地目录。检查 Node.js、npm 和 Git，按仓库说明完成安装。
在 Windows 上请确认桌面快捷方式已创建，打开工作台，在「AI 客户端接入」连接指定客户端。
检查本机服务和客户端登记结果。需要我手动登录或重启时，请告诉我怎么做。
我使用的客户端是 Codex。
```

完成后，直接跳到[注册第一个课题](#注册第一个课题)。

### 也可以自己安装

Windows 首次安装需要联网。先打开 **PowerShell** 或**命令提示符（cmd）**，逐行检查本机环境。

```bat
node -v
npm.cmd -v
git --version
```

如果三条命令都能显示版本号，且 Node.js 为 **22.x（从 22.12.0 起）、24.x 或 26.x**，可直接跳到「获取项目」。

- 如果在 PowerShell 中运行 `npm -v` 提示禁止运行 `npm.ps1`，请改用 `npm.cmd -v`。能显示版本号即可继续，无需重装 Node.js 或修改执行策略。
- 已有其他版本的 Node.js，请通过原安装渠道或版本管理器切换到兼容的 LTS 版本。
- 已安装却提示找不到命令，请先重开终端，仍无法识别时检查 `PATH` 环境变量。

**只运行缺少的组件对应的命令**。第一条安装 Node.js LTS（含 npm），第二条安装 Git。

```bat
winget install --id OpenJS.NodeJS.LTS --exact --source winget --no-upgrade
winget install --id Git.Git --exact --source winget --no-upgrade
```

如果找不到 `winget`，可手动下载安装 [Node.js LTS](https://nodejs.org/zh-cn/download) 和 [Git for Windows](https://git-scm.com/install/windows)。安装或切换版本后，**关闭并重新打开终端**，再次运行上面的三条检查命令。

1. **获取项目**　点击 GitHub 的 **Code → Download ZIP** 并解压，或运行 `git clone https://github.com/Lin-zhijie/dashbear-research.git`。
2. **安装**　进入解压或克隆后的文件夹，双击 [`install.cmd`](install.cmd)，等到显示 `DashBear Kernel Manager installed` 再继续。安装程序会创建桌面和开始菜单快捷方式，请保留这个文件夹。
3. **打开**　双击 [`run.cmd`](run.cmd) 或桌面上的 **DashBear Kernel Manager**。如果先打开了 `run.cmd`，按 `Y` 可安装并启动。已有安装窗口时按 `N`，等待原窗口完成。
4. **连接 AI**　在左侧打开 **AI 客户端接入**，找到你使用的客户端并打开对应开关。若该行显示「手动接入」，按提示完成配置，再点「重新检测」。

Linux 用户可在仓库目录依次运行 `npm run setup` 和 `npm run desktop`。客户端的接入方式见[AI 客户端接入](docs/管理台.md#ai-客户端接入)。

### 注册第一个课题

**完全退出并重新打开你的 AI 客户端**，打开你自己的研究项目文件夹，新建会话，发送下面这句话。

> 把这个项目注册成课题

登记后，DashBear 会在项目的 `AGENTS.md` 中写入工作指引。支持项目指引和本机工具的 AI 会据此自动发现可用能力，按需读取使用方法。打开工作台的「全部课题」，就能看到刚登记的项目。

现在可以交给它第一个任务。

> 先读一下这个项目，整理已有数据、分析脚本和报告。告诉我哪些结论有证据，哪些还要验证，把结果写成一份任务报告。

如果 AI 无法运行本机命令，也可以在 **全部课题 → 新建课题** 选择任意已有文件夹。随后在项目中新建会话，让 AI 读取 `AGENTS.md`。

## 能做什么

### 把工作记在项目里，随时换 Agent 和会话

一个项目文件夹就是一个**课题**。每次分析、实验或写作都可以单独记成一项**任务**。你可以让不同的 Agent 接力，也可以在几周后回到同一个课题继续。

| 谁在工作 | 你可以怎么说 | 工作台里能看到什么 |
| --- | --- | --- |
| Codex 整理数据 | “按观测日清洗数据，保存筛选规则和排除清单。” | 任务报告、处理脚本和排除清单 |
| 你检查结果 | “这两天只是仪器缺测，单独标出来，更新筛选规则。” | 对照原始文件和报告，确认哪些记录需要修正 |
| Claude Code 接手 | “按报告中确认的规则复算，保留新旧结果供我对比。” | 更新后的表格、差异说明和验证记录 |
| 下次打开新会话 | “上次还有哪项假设没验证？” | 未解决的问题、相关证据和下一步计划 |

**工作记忆来自已保存的记录。** 任务报告记录方法和结论，课题交接串起多项任务。临时讨论里有重要决定时，可以告诉 AI「把这个决定和理由写进任务报告」。切换 Agent 时无需迁移私人聊天记录。

### 一眼看清所有课题的进展

在标签页间切换课题，从概览查看最近工作和交接信息。任务页支持搜索、收藏和归档。点开任务，左侧选任务，中间读报告，右侧切换文档或跳到指定章节。需要核对某个结论时，可以直接打开关联的证据和产物。

### 直接查看文件，边写边核对

文件页可以浏览项目目录、查看图片和 PDF、编辑代码与 Markdown。双栏模式下，滚动源码或预览，另一侧会同步跟随。课题概览中的 README 和 AGENTS 也支持双栏编辑。

![文件页中并排显示 Markdown 源码和渲染后的温度表格](docs/images/files.png)

### 在工作台里使用和配置 AI

| 入口 | 可以做什么 |
| --- | --- |
| **AI 客户端接入** | 连接已有的 Codex、Claude Code、Cursor 等客户端，让它们在各自的界面里使用 DashBear。 |
| **会话** | 在当前课题目录里开多个 AI 会话，在聊天与终端之间切换。可以让一个会话检查数据，另一个整理报告。 |
| **AI 工具管理** | 在 Windows 上安装或更新本机工具，为 Codex CLI 和 Claude Code 配置供应商、选择模型或恢复原配置。 |
| **命令与接口** | 集中搜索主干和插件的 MCP 工具、CLI 命令，查看参数、复制示例、跳到详细文档。 |

工作台内的会话使用 Herdr 和本机 AI 工具。模型服务需要你自己的登录或 API 配置。切换供应商可能影响其他课题和客户端，确认前可查看影响范围。详见[会话](docs/管理台.md#会话)与 [AI 工具管理](docs/管理台.md#ai-工具管理)。

### 留下改动和交接记录

AI 可以把改动整理成补丁，供你查看差异、验证、应用或回退。Git 页面展示项目的提交历史。任务归档和 Git 提交相互独立。

## 科研插件预告

**更多科研插件正在路上。** 我们希望把查文献、读论文、整理证据等工作逐步带到同一个课题里，让你从一条研究问题出发，回头能找到支撑结论的材料。

这个仓库提供工作台与插件接口。已有插件可以在「插件管理」中按需添加，支持独立运行的插件也能单独打开。想开发插件，可以从[插件 SDK](packages/plugin-sdk/)和[插件接入规范](docs/插件CLI.md)开始。

## 更新工作台

进入 **外观与通用 → 软件更新 → 检查更新**，有新版本时点击「下载并准备」。完成后保存工作，点击「重启并切换」。从 ZIP 解压和用 Git 克隆的用户都可以使用这个入口，保留原安装文件夹和快捷方式即可。

工作台按需检查 GitHub 的正式版本标签。更新过程需要 Git、Node.js 和 npm。详见[软件更新与版本发布](docs/管理台.md#软件更新与版本发布)。

## 问题反馈

在工作台右上角点击 **问题反馈**，写下遇到的问题，或直接粘贴、拖入截图。需要回复时可以留下联系方式。只有点击提交后，填写的内容和所选原图才会发送至 `feedback.linzhj.top`，由维护者私下查看。提交前请遮挡隐私、密钥和未公开资料。

## 开源许可

DashBear Research 采用 [Apache License 2.0](LICENSE)。欢迎提交问题、改进工作台或开发科研插件。

## 常用文档

- [工作台使用指南](docs/管理台.md) · [命令行与安装排查](docs/CLI.md) · [MCP 接口](docs/MCP接口/README.md)
- [开发与运行](docs/开发.md) · [架构](docs/架构.md) · [测试与验收](docs/验收.md) · [设计哲学](docs/设计哲学/README.md)

<details>
<summary>安装、更新与本机数据</summary>

- Windows 安装中断后，可在原目录重新运行 `install.cmd` 补齐依赖。若仍失败，请记录窗口末尾的失败阶段和对应的第一条报错，参见[安装排查](docs/CLI.md#windows-安装排查)。无需全局安装 Electron。
- Windows 快捷方式缺失时，在仓库目录运行 `npm.cmd run shortcut:desktop`。移动仓库后需重新安装。
- 更新前先从托盘退出工作台。更新代码后再次运行 `install.cmd`，打开工作台，在「内核服务」重启后台服务。关闭窗口会隐藏到托盘。
- 如果 AI 找不到 `dashbear` 命令，请将 Windows 的 `%USERPROFILE%\.local\bin` 或 Linux 的 `~/.local/bin` 加入用户 PATH，重启客户端。可用 `dashbear doctor --json` 检查命令行连接。
- 工作台和后台服务在本机运行。Windows 默认配置和数据库位于 `%LOCALAPPDATA%\DashBear\research-kernel`。项目文件和任务报告保存在项目目录，使用外部 AI 时按所选客户端和模型服务的设置发送内容。

</details>

<details>
<summary>仓库目录</summary>

## 一级资产

| 资产 | 用途 |
|---|---|
| [README.md](README.md) | 产品介绍与快速上手。 |
| [src/](src/README.md) | MCP 协议、课题工具、应用服务、领域、策略、审计和 SQLite 存储。 |
| [tests/](tests/README.md) | 单元、服务、MCP 协议和端到端验收测试。 |
| [docs/](docs/README.md) | 架构、MCP 接口注册表、开发和验收说明。 |
| [desktop/](desktop/README.md) | Electron 管理窗口、系统托盘、本机配置、Agent 发现与 MCP 登记。 |
| [packages/](packages/) | 插件 SDK 与共享界面样式。 |
| [shared/](shared/README.md) | 课题工作区 `AGENTS.md` 受管区块注入共享模块。 |
| [install.cmd](install.cmd) | Windows 一键安装主干与 CLI。 |
| [run.cmd](run.cmd) | Windows 启动工作台。 |
| [start.cmd](start.cmd) | 兼容原启动入口。 |
| `runs/` | 本机任务记录和证据，首次克隆不包含这个目录。 |
| [config/](config/README.md) | 本机配置示例，不包含真实令牌。 |
| [scripts/](scripts/README.md) | 本机配置、构建、迁移复制和编译产物冒烟脚本。 |
| [LICENSE](LICENSE) | Apache License 2.0 许可全文。 |
| [package.json](package.json) | 依赖和运行命令。 |
| [package-lock.json](package-lock.json) | 锁定的完整依赖树。 |
| [.npmrc](.npmrc) | 精确版本安装和引擎约束。 |
| [.gitignore](.gitignore) | 忽略依赖、构建产物、运行数据和临时文件。 |
| [tsconfig.json](tsconfig.json) | TypeScript 类型检查配置。 |
| [tsconfig.build.json](tsconfig.build.json) | 只编译源码的生产构建配置。 |
| [vitest.config.ts](vitest.config.ts) | 测试发现和目录排除。 |

</details>
