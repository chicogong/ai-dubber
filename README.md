# AI配音平台

基于MiniMax TTS的专业AI配音平台，专注中文场景，提供业界领先的多音字处理和流式传输体验。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org)

## 🚀 快速开始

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

## ✨ 核心功能

### 基础功能
- **17种专业音色** - 覆盖男女老少各种风格
- **10种情感控制** - 原生7种 + 模拟3种（温柔、严肃、俏皮）
- **8种声音风格** - 叙述、新闻、故事、广告、对话、有声书、播客、演讲
- **参数精细调节** - 语速、音调、音量自由控制

### 高级编辑器
- **多音字智能纠正** 🏆 - 业界领先的中文处理能力
- **拼音精准控制** - 解决中文TTS最大痛点
- **局部语速调节** - 片段级精细控制
- **多角色对话模式** - 支持多人对话场景配音
- **智能文本处理** - 自动处理日期、电话、停顿

### 技术特性
- **真实流式传输** - SSE/HTTP流，延迟<300ms
- **LLM文本优化** - DeepSeek v3.1深度集成
- **Base64音频传输** - 无需文件路径，直接返回音频数据
- **统一API规范** - RESTful + 标准响应格式

## 📊 竞品对比

| 功能 | 本平台 | 魔音工坊 | ElevenLabs | 科大讯飞 |
|------|--------|----------|------------|----------|
| 中文支持 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| 多音字处理 | ✅ 业界领先 | ✅ | ❌ | ✅ |
| 声音数量 | 17种 | 800+ | 1200+ | 100+ |
| 情感控制 | 10种 | 7种 | 13种 | 7种 |
| 声音克隆 | ⚠️ 计划中 | ✅ 20句话 | ✅ 1分钟 | ✅ |
| 流式传输 | ✅ <300ms | ✅ | ✅ | ✅ |
| 开源 | ✅ MIT | ❌ | ❌ | ❌ |
| 定价 | 免费/按量 | ￥289/年 | $5起/月 | 企业定价 |

### 全球主要竞品
- **国际领先**: ElevenLabs、Murf AI、PlayHT、WellSaid Labs、Speechify、Synthesia、Descript
- **中国市场**: 魔音工坊、科大讯飞、百度AI、阿里云、腾讯云
- **日本市场**: VOICEVOX（开源）、CoeFont（¥3300/月）

## 🛠 技术架构

```
前端 Vue.js 3 → API Gateway → TTS Engine (MiniMax) + LLM (DeepSeek v3.1)
```

### API路由
- `/api/tts/*` - 核心TTS操作
- `/api/advanced/*` - 高级TTS功能（情感、风格、角色）
- `/api/editor/*` - 声音编辑（拼音、多音字、对话）
- `/api/llm/*` - 文本处理与优化
- `/api/audio/*` - 音频文件管理

## 🔧 环境配置

```bash
# MiniMax TTS
MINIMAX_TTS_API_URL=https://api.minimaxi.com/v1/t2a_v2
MINIMAX_TTS_API_KEY=your-key
MINIMAX_TTS_GROUP_ID=your-group-id
MINIMAX_TTS_MODEL=speech-01-turbo

# LLM (DeepSeek v3.1)
LLM_BASE_API_URL=your-endpoint
LLM_API_KEY=your-key
LLM_MODEL=deepseek-v3.1

# Server
PORT=3000
```

## 📚 API示例

```bash
# 生成配音（返回base64音频）
curl -X POST http://localhost:3000/api/tts/generate \
  -H "Content-Type: application/json" \
  -d '{"text": "你好", "voiceId": "male-qn-qingse"}'

# 高级情感控制
curl -X POST http://localhost:3000/api/advanced/generate \
  -H "Content-Type: application/json" \
  -d '{
    "text": "今天天气真好",
    "voiceId": "female-shaonv",
    "emotion": "happy",
    "style": "narration"
  }'
```

## 📈 功能支持矩阵

### ✅ 已支持
- 多音字智能纠正、拼音标注、局部语速调整
- 停顿标记 `{p1}{p2}{p3}`、强调 `**文字**`
- 流式传输（音频+文本）、批量处理
- 8种LLM文本模板、多角色对话

### 🚧 开发中
- 声音克隆（集成第三方服务）
- 背景音乐混合
- SSML标准支持
- WebSocket实时控制

### ❌ 不支持
- 多语言（仅中文）
- 离线使用
- 视频口型同步

## 🎯 适用场景

- **短视频配音** - 抖音、快手、B站内容创作
- **有声读物** - 小说、教材、文档朗读
- **播客制作** - 个人播客、企业播报
- **教育内容** - 课件配音、语言学习
- **游戏配音** - 角色对话、旁白解说

## 📖 文档

- [API协议文档](./docs/API_PROTOCOL.md) - 完整的接口说明
- [开发指南](./CLAUDE.md) - 架构设计与开发规范
- [市场调研报告](./docs/MARKET_RESEARCH.md) - 全球AI配音市场分析
- [开发路线图](./docs/ROADMAP.md) - 产品规划与里程碑

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 License

MIT License - 可免费商用

---

*基于MiniMax TTS API构建 | 最后更新: 2024年9月*