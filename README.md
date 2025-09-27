# AI配音平台

基于MiniMax TTS的专业AI配音平台，专注中文场景，提供业界领先的多音字处理和流式传输体验。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org)
[![API文档](https://img.shields.io/badge/API-文档-blue)](./API_PROTOCOL.md)

## 🆕 最新更新 (v2.0)

- **Base64音频传输** - API现在直接返回base64编码的音频数据，无需文件存储
- **统一响应格式** - 所有API使用标准的 `code/msg/data` 响应格式
- **智能编码检测** - 自动识别MiniMax返回的hex或base64编码
- **优化音频播放** - 前端直接播放base64音频，减少网络请求

## 快速开始

```bash
# 安装
npm install

# 配置（复制.env.example为.env，填入MiniMax API密钥）
cp .env.example .env

# 启动
npm start

# 访问
http://localhost:3000
```

## 主要功能

### 🎯 核心功能
- 17种专业音色 + 7种情感控制
- 智能文本处理（自动处理日期、电话、停顿）
- 文本分段（长文本自动分段）
- 参数调节（语速、音调、音量）

### 🚀 高级编辑器（竞品分析实现）
- **拼音标注与多音字纠正** - 智能识别并修正多音字读音
- **局部语速调整** - 精确控制每个片段的语速
- **停顿与重音标记** - 通过标记控制语音节奏
- **多角色对话模式** - 支持多人对话场景配音
- **智能分句** - 自动识别最佳断句位置

## API示例

```bash
# 生成配音（返回base64音频）
curl -X POST http://localhost:3000/api/tts/generate \
  -H "Content-Type: application/json" \
  -d '{"text": "你好", "voiceId": "male-qn-qingse"}'

# 响应示例
{
  "code": 200,
  "msg": "语音生成成功",
  "data": {
    "audio": "base64编码的音频数据...",
    "mimeType": "audio/mpeg",
    "duration": 1.5,
    "size": 24000
  }
}

# 拼音标注（新功能）
curl -X POST http://localhost:3000/api/editor/pinyin \
  -H "Content-Type: application/json" \
  -d '{"text": "银行行长"}'

# 多角色对话（新功能）
curl -X POST http://localhost:3000/api/editor/dialogue \
  -H "Content-Type: application/json" \
  -d '{"dialogues": [{"speaker": "male-qn-qingse", "text": "你好", "emotion": "happy"}]}'
```

## 文本标记

- `{p1}` `{p2}` `{p3}` - 停顿控制
- `**文字**` - 强调
- `_文字_` - 轻柔语气
- `<fast>文字</fast>` - 加速
- `<slow>文字</slow>` - 减速

## 竞品优势对比

基于2024-2025年市场调研，我们的平台具备以下独特优势：

### ✅ 已实现的差异化功能
- **多音字智能纠正** - 业界领先的中文处理能力
- **拼音精准控制** - 解决中文TTS最大痛点
- **局部语速调节** - 片段级精细控制
- **真实流式传输** - SSE/流式响应，延迟<300ms
- **LLM文本优化** - DeepSeek v3.1深度集成

### 🚀 对标国际顶级平台
- 对标 **ElevenLabs** 的流式传输技术
- 对标 **魔音工坊** 的多音字处理
- 对标 **PlayHT** 的低延迟架构
- 对标 **WellSaid Labs** 的API设计

详见 [竞品分析报告](./COMPETITOR_ANALYSIS.md)

## 📚 完整文档

| 文档 | 说明 |
|------|------|
| [项目总览](./PROJECT_OVERVIEW.md) | 🆕 系统概览、架构图、技术指标 |
| [API协议文档](./API_PROTOCOL.md) | RESTful API接口说明、流式传输协议 |
| [功能支持矩阵](./FEATURE_SUPPORT_MATRIX.md) | 详细的功能支持情况、技术限制说明 |
| [竞品分析报告](./COMPETITOR_ANALYSIS.md) | 2024-2025市场调研、竞品对比 |
| [架构设计文档](./CLAUDE.md) | 系统架构、开发指南、部署说明 |

## 🚀 快速导航

- **想要快速体验？** → 查看[快速开始](#快速开始)
- **需要API集成？** → 阅读[API文档](./API_PROTOCOL.md)
- **了解功能边界？** → 参考[功能矩阵](./FEATURE_SUPPORT_MATRIX.md)
- **商业化评估？** → 查看[竞品分析](./COMPETITOR_ANALYSIS.md)

## License

MIT