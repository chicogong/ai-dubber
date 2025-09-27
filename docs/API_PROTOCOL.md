# API通信协议文档

## 重要更新

**音频传输方式变更** (v2.0):
- TTS接口现在直接返回base64编码的音频数据，无需额外访问文件路径
- 所有响应统一使用 `code/msg/data` 三字段格式
- 客户端可直接使用base64数据播放音频，减少网络请求

**高级功能更新** (v2.1) - 对标魔音工坊:
- 新增10种情感控制（可调节强度）
- 新增8种声音风格（新闻、故事、播客等）
- 新增10种角色迁移（不同年龄性别）
- 支持SSML标记语言
- 支持"捏声音"功能（文字描述生成声音）

## 流式传输支持

为了提升用户体验，系统支持以下流式传输：

1. **TTS音频流** ✅ - `/api/tts/stream` 实时返回MP3音频流
2. **LLM文本流** ✅ - `/api/llm/stream/*` 真实SSE流，逐字输出
3. **MiniMax流式TTS** ✅ - 支持SSE格式的实时音频流传输

### 流式传输优势
- **更快的首字节时间** - 用户更快看到响应
- **更好的用户体验** - 渐进式内容展示
- **节省带宽** - 可随时中断传输

## 统一响应格式

所有API响应都使用HTTP状态码200，通过`code`字段表示业务状态：

```json
{
  "code": 200,     // 业务状态码：200成功，400客户端错误，500服务端错误
  "msg": "string",  // 响应消息
  "data": {}        // 响应数据，错误时为null
}
```

## API端点列表

### 1. TTS核心功能

#### 1.1 生成语音
- **POST** `/api/tts/generate`
- **请求体：**
```json
{
  "text": "要转换的文本",
  "voiceId": "male-qn-qingse",
  "engine": "minimax",  // 可选，默认minimax
  "options": {
    "speed": 1.0,      // 语速 0.5-2.0
    "pitch": 1.0,      // 音调 0.5-2.0
    "volume": 1.0,     // 音量 0.5-1.5
    "emotion": "neutral"  // 情感：neutral/happy/sad/angry等
  }
}
```
- **响应：**
```json
{
  "code": 200,
  "msg": "语音生成成功",
  "data": {
    "success": true,
    "audio": "base64编码的音频数据...",
    "mimeType": "audio/mpeg",
    "requestId": "uuid",
    "size": 42036,
    "duration": 2.52,
    "provider": "minimax",
    "model": "speech-01-turbo",
    "voice_id": "male-qn-qingse",
    "sample_rate": 32000,
    "format": "mp3",
    "usage_characters": 17
  }
}
```

#### 1.2 获取音色列表
- **GET** `/api/tts/voices`
- **响应：**
```json
{
  "code": 200,
  "msg": "获取音色列表成功",
  "data": [
    {
      "id": "male-qn-qingse",
      "name": "青涩青年",
      "gender": "male",
      "description": "青涩年轻的男声",
      "provider": "minimax"
    }
  ]
}
```

#### 1.3 文本预处理
- **POST** `/api/tts/preprocess`
- **请求体：**
```json
{
  "text": "今天2024-11-25",
  "options": {
    "autoPause": true,
    "processNumbers": true,
    "processDates": true,
    "emphasisMarker": true
  }
}
```
- **响应：**
```json
{
  "code": 200,
  "msg": "文本处理成功",
  "data": {
    "original": "今天2024-11-25",
    "processed": "今天2024年11月25日",
    "duration": 3.5,
    "charCount": 12
  }
}
```

#### 1.4 文本分段
- **POST** `/api/tts/segment`
- **请求体：**
```json
{
  "text": "长文本内容...",
  "maxLength": 500
}
```
- **响应：**
```json
{
  "code": 200,
  "msg": "文本分段成功",
  "data": {
    "segments": [
      {
        "index": 1,
        "text": "第一段文本",
        "charCount": 100,
        "duration": 5.2
      }
    ],
    "totalSegments": 3,
    "totalDuration": 15.6,
    "totalChars": 300
  }
}
```

#### 1.5 流式生成
- **POST** `/api/tts/stream`
- **请求体：** 同生成语音接口
- **响应：** 音频流（audio/mpeg）直接二进制流传输

#### 1.6 批量生成
- **POST** `/api/tts/batch`
- **请求体：**
```json
{
  "items": [
    {
      "text": "第一段文本",
      "voiceId": "male-qn-qingse",
      "options": {}
    }
  ]
}
```
- **响应：**
```json
{
  "code": 200,
  "msg": "批量处理完成",
  "data": {
    "total": 3,
    "successful": 2,
    "failed": 1,
    "results": [
      {
        "index": 0,
        "success": true,
        "audio": "base64编码的音频数据...",
        "mimeType": "audio/mpeg",
        "size": 42036,
        "duration": 2.52,
        "text": "第一段文本..."
      }
    ]
  }
}
```

### 2. 声音编辑器功能

#### 2.1 拼音标注
- **POST** `/api/editor/pinyin`
- **请求体：**
```json
{
  "text": "银行行长"
}
```
- **响应：**
```json
{
  "code": 200,
  "msg": "拼音标注成功",
  "data": {
    "original": "银行行长",
    "pinyin": ["yín", "háng", "háng", "cháng"],
    "annotated": [
      {"char": "银", "pinyin": "yín"},
      {"char": "行", "pinyin": "háng"},
      {"char": "行", "pinyin": "háng"},
      {"char": "长", "pinyin": "cháng"}
    ]
  }
}
```

#### 2.2 多音字处理
- **POST** `/api/editor/polyphonic`
- **请求体：**
```json
{
  "text": "银行行长",
  "corrections": [
    {"char": "长", "index": 3, "pinyin": "zhǎng"}
  ]
}
```

#### 2.3 局部语速调整
- **POST** `/api/editor/speed`
- **请求体：**
```json
{
  "text": "这是一段文本",
  "segments": [
    {"start": 0, "end": 2, "speed": 1.5}
  ]
}
```

#### 2.4 停顿和重音标记
- **POST** `/api/editor/markers`
- **请求体：**
```json
{
  "text": "这是一段文本",
  "markers": [
    {"type": "pause", "position": 2, "duration": 500},
    {"type": "emphasis", "start": 4, "end": 6}
  ]
}
```

#### 2.5 多角色对话
- **POST** `/api/editor/dialogue`
- **请求体：**
```json
{
  "dialogues": [
    {
      "speaker": "male-qn-qingse",
      "text": "你好",
      "emotion": "happy",
      "pause_after": 500
    }
  ]
}
```
- **响应：**
```json
{
  "code": 200,
  "msg": "对话处理成功",
  "data": {
    "segments": [
      {
        "id": "segment_0",
        "speaker": "male-qn-qingse",
        "text": "你好",
        "emotion": "happy",
        "pause_after": 500
      }
    ],
    "totalSegments": 1
  }
}
```

### 3. 音频管理

#### 3.1 获取音频列表
- **GET** `/api/audio/list?page=1&limit=20`
- **响应：**
```json
{
  "code": 200,
  "msg": "获取音频列表成功",
  "data": {
    "files": [
      {
        "filename": "minimax_male_qn_qingse_1758724571957.mp3",
        "url": "/audio/minimax_male_qn_qingse_1758724571957.mp3",
        "size": 42036,
        "sizeFormatted": "41 KB",
        "created": "2025-09-24T14:36:12.000Z",
        "timestamp": 1758724571957,
        "voiceId": "male_qn_qingse",
        "format": "mp3",
        "duration": 2.6
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "totalPages": 1
    }
  }
}
```

#### 3.2 删除音频
- **DELETE** `/api/audio/:filename`
- **响应：**
```json
{
  "code": 200,
  "msg": "文件删除成功",
  "data": null
}
```

#### 3.3 下载音频
- **GET** `/api/audio/download/:filename`
- **响应：** 文件流

#### 3.4 清空所有音频
- **DELETE** `/api/audio/clear`
- **响应：**
```json
{
  "code": 200,
  "msg": "清空成功",
  "data": {
    "deleted": 10,
    "failed": 0
  }
}
```

### 4. MiniMax特有功能

#### 4.1 获取情感列表
- **GET** `/api/minimax/emotions`
- **响应：**
```json
{
  "code": 200,
  "msg": "获取情感列表成功",
  "data": [
    {
      "id": "neutral",
      "name": "中性",
      "description": "自然平和的语调"
    }
  ]
}
```

#### 4.2 获取模型列表
- **GET** `/api/minimax/models`
- **响应：**
```json
{
  "code": 200,
  "msg": "获取模型列表成功",
  "data": [
    {
      "id": "speech-01-turbo",
      "name": "Speech-01-Turbo",
      "description": "快速生成，性能出色"
    }
  ]
}
```

### 5. LLM文本处理

**使用模型：DeepSeek v3.1**

#### 5.1 流式生成（推荐，更快响应）
- **POST** `/api/llm/stream/generate`
- **请求体：**
```json
{
  "prompt": "写一段关于春天的描述",
  "options": {
    "temperature": 0.8,
    "maxTokens": 1000
  }
}
```
- **响应：** Server-Sent Events (SSE)流
```
data: {"type":"delta","content":"春天"}
data: {"type":"delta","content":"来了"}
data: {"type":"done","content":"春天来了..."}
```

#### 5.2 流式文本处理（推荐）
- **POST** `/api/llm/stream/process`
- **请求体：**
```json
{
  "text": "今天天气真好",
  "type": "expand",
  "options": {
    "temperature": 0.7
  }
}
```
- **响应：** SSE流格式，逐字输出

#### 5.3 获取LLM模板
- **GET** `/api/llm/templates`
- **响应：**
```json
{
  "code": 200,
  "msg": "获取模板成功",
  "data": [
    {
      "type": "expand",
      "name": "扩写",
      "description": "将文本扩展为更详细的内容",
      "prompt": "请将以下文本扩展..."
    }
  ]
}
```

#### 5.2 处理文本
- **POST** `/api/llm/process`
- **请求体：**
```json
{
  "text": "今天天气真好",
  "type": "expand",
  "options": {
    "temperature": 0.7,
    "maxTokens": 500
  }
}
```

#### 5.3 自由生成
- **POST** `/api/llm/generate`
- **请求体：**
```json
{
  "prompt": "写一段关于春天的描述",
  "options": {
    "temperature": 0.8,
    "maxTokens": 1000,
    "stream": false
  }
}
```

### 6. 引擎管理

#### 6.1 获取引擎列表
- **GET** `/api/engines/list`
- **响应：**
```json
{
  "code": 200,
  "msg": "获取引擎列表成功",
  "data": [
    {
      "id": "minimax",
      "name": "MiniMax TTS",
      "description": "高质量AI语音合成",
      "features": ["高音质", "情感控制", "专业音色", "流式传输"]
    }
  ]
}
```

#### 6.2 健康检查
- **GET** `/api/engines/health`
- **响应：**
```json
{
  "code": 200,
  "msg": "引擎健康检查成功",
  "data": {
    "status": "healthy",
    "engine": "minimax",
    "voiceCount": 17
  }
}
```

#### 6.3 引擎统计
- **GET** `/api/engines/stats`
- **响应：**
```json
{
  "code": 200,
  "msg": "获取统计信息成功",
  "data": {
    "activeEngine": "minimax",
    "totalVoices": 17,
    "emotionsSupported": 7,
    "modelsAvailable": 1
  }
}
```

### 7. 系统接口

#### 7.1 健康检查
- **GET** `/api/health`
- **响应：**
```json
{
  "code": 200,
  "msg": "系统健康检查成功",
  "data": {
    "status": "healthy",
    "timestamp": "2025-09-24T14:36:12.000Z",
    "version": "1.0.0"
  }
}
```

## 文本标记说明

支持的文本标记：

- `{p1}` - 短停顿（约0.3秒）
- `{p2}` - 中停顿（约0.6秒）
- `{p3}` - 长停顿（约0.9秒）
- `**文字**` - 强调
- `_文字_` - 轻柔语气
- `<fast>文字</fast>` - 加速
- `<slow>文字</slow>` - 减速

## 错误码说明

- `200` - 成功
- `400` - 客户端错误（参数错误、验证失败等）
- `404` - 资源不存在
- `500` - 服务器错误

## WebSocket支持（未来扩展）

预留WebSocket接口用于实时语音流传输和控制。

## 安全性说明

1. 所有API都应通过HTTPS传输（生产环境）
2. 敏感数据（API密钥）通过环境变量配置
3. 文件上传限制大小和类型
4. 输入验证和清理
