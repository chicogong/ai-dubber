# 项目总览

## 项目信息
- **名称**: AI配音平台
- **版本**: 1.0.0
- **技术栈**: Node.js + Express + Vue.js 3
- **核心引擎**: MiniMax TTS (speech-01-turbo)
- **LLM模型**: DeepSeek v3.1
- **开源协议**: MIT

## 系统架构

```
┌─────────────────────────────────────────┐
│           前端 (Vue.js 3)               │
│  ┌─────────┬──────────┬──────────┐     │
│  │ 编辑器  │ 音频管理  │ 参数控制 │     │
│  └─────────┴──────────┴──────────┘     │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│         后端 (Express.js)               │
│  ┌─────────┬──────────┬──────────┐     │
│  │ 路由层  │ 控制器层  │ 中间件  │     │
│  └─────────┴──────────┴──────────┘     │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
┌──────────────┐        ┌──────────────┐
│  MiniMax API │        │ DeepSeek API │
│   (TTS引擎)  │        │  (LLM引擎)  │
└──────────────┘        └──────────────┘
```

## 核心功能模块

### 1. TTS语音合成模块
- **引擎**: MiniMax TTS
- **音色**: 17种专业音色
- **情感**: 7种情感控制
- **格式**: MP3 (32kHz, 128kbps)
- **特色**: 流式传输、批量处理

### 2. 文本编辑模块
- **多音字纠正**: 基于pinyin-pro的智能处理
- **标记系统**: 停顿、重音、语速控制
- **预处理**: 日期、电话、数字智能转换
- **分段**: 智能长文本分割

### 3. 声音编辑器
- **拼音标注**: 精准控制发音
- **局部调节**: 片段级参数控制
- **多角色**: 对话场景支持
- **实时预览**: 快速试听

### 4. LLM文本优化
- **模型**: DeepSeek v3.1
- **模板**: 8种预设模板
- **流式**: SSE实时输出
- **自定义**: 灵活prompt

### 5. API服务
- **协议**: RESTful + SSE
- **格式**: JSON (code/msg/data)
- **文档**: 完整API说明
- **认证**: 环境变量配置

## 目录结构

```
ai-dubber/
├── controllers/          # 业务逻辑控制器
│   ├── minimaxController.js    # MiniMax TTS控制
│   ├── llmController.js        # LLM文本处理
│   ├── llmStreamController.js  # LLM流式处理
│   ├── textProcessor.js        # 文本预处理
│   ├── voiceEditor.js          # 声音编辑器
│   └── ttsEngineManager.js     # TTS引擎管理
│
├── routes/              # API路由
│   ├── tts.js          # TTS核心路由
│   ├── editor.js       # 编辑器路由
│   ├── llm.js          # LLM路由
│   ├── audio.js        # 音频管理路由
│   ├── minimax.js      # MiniMax专用路由
│   └── engines.js      # 引擎管理路由
│
├── middleware/          # 中间件
│   └── errorHandler.js # 错误处理
│
├── public/             # 前端资源
│   ├── index.html      # 主页面
│   ├── js/
│   │   └── app.js      # Vue应用
│   └── css/
│       └── style.css   # 样式文件
│
├── audio/              # 音频文件存储
├── uploads/            # 上传文件临时存储
│
├── .env               # 环境配置
├── server.js          # 服务器入口
├── package.json       # 项目依赖
│
└── 文档/
    ├── README.md                    # 项目说明
    ├── API_PROTOCOL.md             # API协议
    ├── FEATURE_SUPPORT_MATRIX.md   # 功能矩阵
    ├── COMPETITOR_ANALYSIS.md      # 竞品分析
    └── CLAUDE.md                   # 架构文档
```

## 环境变量

```bash
# MiniMax TTS配置
MINIMAX_TTS_API_URL=https://api.minimaxi.com/v1/t2a_v2
MINIMAX_TTS_API_KEY=你的密钥
MINIMAX_TTS_GROUP_ID=你的组ID
MINIMAX_TTS_MODEL=speech-01-turbo

# LLM配置
LLM_BASE_API_URL=http://v2.open.venus.oa.com/llmproxy
LLM_API_KEY=你的密钥
LLM_MODEL=deepseek-v3.1

# 服务配置
PORT=3000
```

## 性能指标

| 指标 | 数值 | 说明 |
|------|------|------|
| 首字节延迟 | <1s | TTS响应时间 |
| 并发处理 | 10个 | 批量任务上限 |
| 文本长度 | 5000字 | 单次最大字符 |
| 音频质量 | 32kHz/128kbps | MP3格式 |
| 流式传输 | 支持 | SSE/HTTP流 |

## 技术亮点

1. **多音字处理** - 业界领先的中文处理能力
2. **流式传输** - 真实SSE流，优秀的用户体验
3. **模块化设计** - 清晰的架构，易于扩展
4. **完整文档** - API、功能、竞品全覆盖
5. **开源友好** - MIT协议，可商用

## 已知限制

1. **声音数量** - 仅17种（竞品100+）
2. **语言支持** - 仅中文
3. **声音克隆** - 不支持
4. **音频后处理** - 无背景音乐/音效
5. **离线使用** - 依赖云端API

## 开发团队

- 架构设计: 基于MiniMax官方API
- 前端开发: Vue.js 3 Composition API
- 后端开发: Node.js + Express
- 文档编写: Markdown + API规范

## 项目状态

- ✅ 核心功能完成
- ✅ API文档完整
- ✅ 流式传输实现
- ✅ 多音字处理
- 🔄 声音克隆（计划中）
- 🔄 背景音乐（计划中）
- 🔄 移动端适配（计划中）

## 联系方式

- 项目地址: [GitHub Repository](https://github.com/yourusername/ai-dubber)
- 问题反馈: [Issues](https://github.com/yourusername/ai-dubber/issues)
- 许可协议: [MIT License](./LICENSE)

## 更新日志

### v1.0.0 (2024-09)
- 初始版本发布
- 集成MiniMax TTS引擎
- 实现多音字纠正
- 添加流式传输支持
- 集成DeepSeek LLM
- 完善API文档

---

*最后更新: 2024年9月*