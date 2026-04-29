# MiniMax AI 使用指南

## 为什么选择 MiniMax？

- ✅ **国内直连**：无需翻墙，直接访问
- ✅ **高性价比**：价格实惠，性能出色
- ✅ **响应快速**：延迟低，体验流畅
- ✅ **稳定可靠**：服务稳定，值得信赖

## 获取 MiniMax API Key

### 1. 注册账号

访问 MiniMax 开放平台：https://platform.minimax.chat/

### 2. 创建 API Key

1. 登录后进入控制台
2. 点击左侧菜单「API」
3. 点击「创建密钥」
4. 复制生成的 API Key

### 3. 获取模型信息

- **推荐模型**：`MiniMax-M2.7`
- **支持模型**：
  - Auto（自动选择）
  - GLM-5v-Turbo、GLM-5.0-Turbo、GLM-5.0、GLM-4.7（智谱系列）
  - Kimi-K2.5、Kimi-K2-Thinking（月之暗面系列）
  - MiniMax-M2.7、MiniMax-M2.5（MiniMax 系列）
  - DeepSeek-V3.2（DeepSeek 系列）
- **API 地址**：`https://api.minimax.chat/v1`

## 在小程序中配置

### 方式一：一键配置（推荐）

1. 打开小程序，进入「设置」页面
2. 在「推荐平台」区域，点击「MiniMax」
3. 系统会自动填入 API 地址和模型
4. 粘贴你的 API Key
5. 点击「保存设置」
6. 点击「测试连接」确认配置成功

### 方式二：手动配置

1. API Base URL：`https://api.minimax.chat/v1`
2. 模型：从下拉列表选择（如 MiniMax-M2.7），或输入自定义模型名称
3. 填入 API Key 后保存

## 常见问题

### Q: MiniMax API Key 格式是什么？

A: MiniMax API Key 通常是 `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxx|group-xxx` 的格式，直接复制完整的 Key 即可。

### Q: 出现 "API Key 无效" 错误？

A: 请检查：
1. API Key 是否完整复制（包含 `|` 后的 group 部分）
2. API Key 是否过期
3. API Key 是否有对应模型的调用权限

### Q: 响应速度慢？

A: 可以尝试：
1. 检查网络连接
2. 减少代码片段长度
3. 换个时间段使用

### Q: 如何查看用量？

A: 登录 MiniMax 控制台 https://platform.minimax.chat/ ，在「用量统计」中查看。

## 费用说明

- MiniMax 提供一定的免费额度
- 具体费用请参考官网定价：https://platform.minimax.chat/pricing
- 建议先使用免费额度测试

## 技术支持

- MiniMax 官网：https://www.minimax.io/
- 开放平台：https://platform.minimax.chat/
- 文档中心：https://platform.minimax.chat/document
