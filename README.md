# AI 编程助手小程序

一个基于真实 AI API 的微信小程序，提供代码生成、代码解释/审查、编程问答三大功能。

**🔥 强烈推荐使用 MiniMax AI** - 国内直连，高性价比，无需翻墙！

## 功能

| 功能 | 说明 |
|------|------|
| ⚡ 代码生成 | 描述需求 → 选择语言 → 自动生成代码 |
| 🔍 代码解释 | 粘贴代码 → AI 逐步讲解逻辑 |
| 🛡️ 代码审查 | 粘贴代码 → 发现潜在问题与优化建议 |
| 💬 编程问答 | 多轮对话，解决任何编程技术问题 |

## 快速开始

### 1. 用微信开发者工具打开

打开[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)，
导入本目录（`D:\miniprogram-ai-coder`）。

> AppID 可先用测试号，或填入自己的 AppID。

### 2. 配置 API Key

小程序启动后，进入「设置」tab，填写：

- **API Key**：从 OpenAI、DeepSeek、Groq 等平台获取
- **API Base URL**：默认 `https://api.openai.com/v1`，国内可用 DeepSeek：`https://api.deepseek.com/v1`
- **模型**：选择或输入模型名称

填写完成后点「测试连接」验证。

### 3. 推荐平台（无需境外支付）

| 平台 | Base URL | 说明 |
|------|----------|------|
| MiniMax | `https://api.minimax.chat/v1` | 国内直连，高性价比，支持 MiniMax-M2.7、GLM、Kimi 等多种模型 |
| Groq | `https://api.groq.com/openai/v1` | 免费额度，速度快 |
| 火山引擎 | `https://ark.cn-beijing.volces.com/api/v3` | 字节跳动，国内可用 |

## 项目结构

```
miniprogram-ai-coder/
├── app.js              # 全局初始化
├── app.json            # 路由 & tabBar
├── app.wxss            # 全局样式
├── utils/
│   └── ai.js           # AI API 封装（callAI/generateCode/analyzeCode/askQuestion）
├── pages/
│   ├── index/          # 首页（功能入口）
│   ├── codegen/        # 代码生成页
│   ├── codeview/       # 代码解释/审查页
│   ├── chat/           # 编程问答（多轮对话）
│   └── settings/       # API Key 设置页
└── images/             # 放置 tabBar 图标（见下方说明）
```

## TabBar 图标

需在 `images/` 目录放置以下图片（PNG，建议 81×81px）：

- `home.png` / `home_active.png`
- `chat.png` / `chat_active.png`
- `setting.png` / `setting_active.png`

可从 [Iconfont](https://www.iconfont.cn/) 免费下载。
