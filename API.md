# AI配音平台 API 文档

## 概述

AI配音平台提供多引擎TTS语音合成、LLM文本处理和项目管理功能。支持默认TTS和MiniMax TTS两种引擎，提供丰富的音色选择和高质量语音合成。

**Base URL**: `http://localhost:3000`

## 认证

目前API暂不需要认证，后续版本将添加API Key认证机制。

---

## TTS语音合成 API

### 1. 获取所有可用音色

```http
GET /api/voices
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "male-qn-qingse",
      "name": "青涩青年",
      "gender": "male",
      "description": "青涩年轻的男声",
      "provider": "minimax",
      "engine": "minimax",
      "engineName": "MiniMax TTS"
    }
  ]
}
```

### 2. 获取引擎状态

```http
GET /api/engines/status
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "default": {
      "status": "healthy",
      "name": "默认TTS",
      "voiceCount": 8,
      "features": ["流式传输", "PCM支持", "基础音色"]
    },
    "minimax": {
      "status": "healthy",
      "name": "MiniMax TTS",
      "voiceCount": 17,
      "features": ["高音质", "情感控制", "专业音色", "有声书模式"]
    }
  }
}
```

### 3. 生成语音 (文件模式)

```http
POST /api/tts/generate
```

**请求参数**:
```json
{
  "text": "要转换的文本内容",
  "voiceId": "male-qn-qingse",
  "engine": "minimax",
  "options": {
    "speed": 1.0,
    "pitch": 0,
    "volume": 1.0,
    "emotion": "neutral"
  }
}
```

**参数说明**:
- `text`: 要合成的文本 (必填)
- `voiceId`: 音色ID (必填)
- `engine`: 指定引擎 (可选，默认自动选择)
- `options.speed`: 语速 0.5-2.0 (可选，默认1.0)
- `options.pitch`: 音调 -1.0~1.0 (可选，默认0)
- `options.volume`: 音量 0.1-2.0 (可选，默认1.0)
- `options.emotion`: 情感 (可选，仅MiniMax支持)

**响应示例**:
```json
{
  "success": true,
  "data": {
    "audioUrl": "/audio/minimax_male-qn-qingse_1640995200000.mp3",
    "filename": "minimax_male-qn-qingse_1640995200000.mp3",
    "requestId": "uuid-string",
    "size": 245760,
    "duration": 15.36,
    "engine": "minimax",
    "engineName": "MiniMax TTS",
    "provider": "minimax",
    "model": "speech-01-turbo"
  }
}
```

### 4. 流式语音生成

```http
POST /api/tts/stream
```

**请求参数**: 同生成语音API

**响应**: 直接返回音频流 (Content-Type: audio/mpeg 或 audio/wav)

**响应头**:
- `X-Request-Id`: 请求ID
- `X-Provider`: 使用的TTS提供商
- `X-Model`: 使用的模型

### 5. 批量语音生成

```http
POST /api/tts/batch
```

**请求参数**:
```json
{
  "items": [
    {
      "text": "第一段文本",
      "voiceId": "male-qn-qingse",
      "options": {"speed": 1.0}
    },
    {
      "text": "第二段文本",
      "voiceId": "female-shaonv",
      "options": {"emotion": "happy"}
    }
  ]
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "index": 0,
      "success": true,
      "audioUrl": "/audio/file1.mp3",
      "text": "第一段文本",
      "duration": 5.2
    },
    {
      "index": 1,
      "success": false,
      "error": "TTS generation failed",
      "text": "第二段文本"
    }
  ]
}
```

---

## LLM文本处理 API

### 1. 获取处理模板

```http
GET /api/llm/templates
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "type": "expand",
      "name": "扩写",
      "description": "将简短文本扩展为详细内容"
    },
    {
      "type": "rewrite",
      "name": "改写",
      "description": "改变文本表达方式，保持核心意思"
    }
  ]
}
```

### 2. 处理文本

```http
POST /api/llm/process
```

**请求参数**:
```json
{
  "text": "原始文本内容",
  "type": "expand",
  "options": {
    "target_lang": "English",
    "temperature": 0.7,
    "max_tokens": 2000
  }
}
```

**参数说明**:
- `text`: 要处理的文本 (必填)
- `type`: 处理类型 (必填) - expand/rewrite/polish/summarize/translate/dialogue/news/story
- `options.target_lang`: 翻译目标语言 (translate类型必填)
- `options.temperature`: 创意度 0.0-1.0 (可选)
- `options.max_tokens`: 最大输出长度 (可选)

**响应示例**:
```json
{
  "success": true,
  "data": {
    "original_text": "原始文本",
    "processed_text": "处理后的文本内容...",
    "processing_type": "expand",
    "processing_name": "扩写",
    "tokens_used": 150,
    "model": "deepseek-v3.1"
  }
}
```

### 3. 批量处理文本

```http
POST /api/llm/batch
```

**请求参数**:
```json
{
  "items": [
    {
      "text": "文本1",
      "type": "expand"
    },
    {
      "text": "文本2",
      "type": "polish",
      "options": {"temperature": 0.5}
    }
  ]
}
```

### 4. 自由内容生成

```http
POST /api/llm/generate
```

**请求参数**:
```json
{
  "prompt": "请写一个关于春天的小诗",
  "options": {
    "temperature": 0.8,
    "max_tokens": 1500
  }
}
```

---

## 引擎管理 API

### 1. 获取引擎列表

```http
GET /api/engines
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "minimax",
      "name": "MiniMax TTS",
      "description": "MiniMax高质量TTS服务，音色丰富",
      "features": ["高音质", "情感控制", "专业音色", "有声书模式"]
    }
  ]
}
```

### 2. 获取引擎统计

```http
GET /api/engines/stats
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "minimax": {
      "name": "MiniMax TTS",
      "voiceCount": 17,
      "maleVoices": 10,
      "femaleVoices": 7,
      "features": ["高音质", "情感控制"]
    }
  }
}
```

### 3. 引擎健康检查

```http
GET /api/engines/health
GET /api/engines/health/:engine
```

---

## MiniMax专用功能

### 1. 获取情感列表

```http
GET /api/minimax/emotions
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "neutral",
      "name": "中性",
      "description": "自然平和的语调"
    },
    {
      "id": "happy",
      "name": "高兴",
      "description": "愉快欢乐的语调"
    }
  ]
}
```

### 2. 获取模型列表

```http
GET /api/minimax/models
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "speech-01-turbo",
      "name": "Speech-01-Turbo",
      "description": "快速生成，性能出色"
    }
  ]
}
```

---

## 错误处理

所有API在出错时返回统一格式:

```json
{
  "success": false,
  "error": "错误描述信息",
  "code": "ERROR_CODE"
}
```

**常见错误码**:
- `INVALID_VOICE_ID`: 无效的音色ID
- `ENGINE_UNAVAILABLE`: TTS引擎不可用
- `TEXT_TOO_LONG`: 文本超出长度限制
- `RATE_LIMIT_EXCEEDED`: 请求频率超限
- `API_KEY_INVALID`: API密钥无效

---

## 使用限制

- 单次文本长度: 最大5000字符
- 并发请求: 最大10个/秒
- 音频文件: 自动清理30天前的文件
- 流式传输: 超时时间60秒

---

## 更新日志

### v1.0.0 (2024-01-01)
- 支持默认TTS和MiniMax TTS双引擎
- 实现LLM文本处理功能
- 提供批量处理和流式传输
- 完整的API文档和错误处理