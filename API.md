# AI配音平台 API 协议文档

## 基础信息

- **基础URL**: `http://localhost:3000`
- **Content-Type**: `application/json`
- **响应格式**: JSON
- **HTTP状态码**: 统一返回200，通过response body中的code字段标识结果

## 通用响应格式

### 成功响应
```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {
    // 具体数据
  }
}
```

### 错误响应
```json
{
  "code": 400,
  "msg": "错误描述",
  "data": null
}
```

## 业务状态码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 认证失败 |
| 404 | 资源不存在 |
| 408 | 请求超时 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |

**注意**: 所有API请求的HTTP状态码都是200，实际的业务状态通过响应体中的`code`字段判断。

---

## TTS相关接口

### 1. 获取音色列表

**GET** `/api/tts/voices`

**响应示例**:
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

### 2. 生成语音

**POST** `/api/tts/generate`

**请求参数**:
```json
{
  "text": "要转换的文本",
  "voiceId": "male-qn-qingse",
  "options": {
    "speed": 1.0,
    "pitch": 1.0,
    "volume": 1.0,
    "emotion": "neutral",
    "engine": "minimax"
  }
}
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "语音生成成功",
  "data": {
    "audioUrl": "/audio/minimax_male_qn_qingse_1234567890.mp3",
    "filename": "minimax_male_qn_qingse_1234567890.mp3",
    "requestId": "uuid-string",
    "size": 45492,
    "duration": 2.736,
    "provider": "minimax",
    "model": "speech-01-turbo",
    "voice_id": "male-qn-qingse",
    "sample_rate": 32000,
    "format": "mp3",
    "usage_characters": 19
  }
}
```

### 3. 流式语音生成

**POST** `/api/tts/stream`

**请求参数**: 同生成语音接口

**响应**: 音频流数据 (Content-Type: audio/mpeg)

---

## LLM相关接口

### 1. 获取LLM模板

**GET** `/api/llm/templates`

**响应示例**:
```json
{
  "code": 200,
  "msg": "获取LLM模板成功",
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

### 2. 文本处理

**POST** `/api/llm/process`

**请求参数**:
```json
{
  "text": "原始文本",
  "type": "expand",
  "options": {
    "temperature": 0.7,
    "max_tokens": 2000,
    "target_lang": "英文"
  }
}
```

**响应示例**:
```json
{
  "code": 200,
  "msg": "LLM处理成功",
  "data": {
    "success": true,
    "original_text": "原始文本",
    "processed_text": "处理后的文本",
    "processing_type": "expand",
    "processing_name": "扩写",
    "tokens_used": 150,
    "model": "deepseek-v3.1"
  }
}
```

### 3. 流式文本处理

**POST** `/api/llm/process/stream`

**请求参数**: 同文本处理接口

**响应**: Server-Sent Events (Content-Type: text/event-stream)

**事件格式**:
```
data: {"type":"start","message":"正在处理文本..."}

data: {"type":"delta","content":"新增","fullText":"新增内容"}

data: {"type":"complete","data":{"processed_text":"完整处理结果"}}

data: [DONE]
```

---

## MiniMax相关接口

### 1. 获取情感列表

**GET** `/api/minimax/emotions`

**响应示例**:
```json
{
  "code": 200,
  "msg": "获取MiniMax情绪列表成功",
  "data": [
    {
      "id": "neutral",
      "name": "中性",
      "description": "平稳自然的情感表达"
    }
  ]
}
```

### 2. 获取模型列表

**GET** `/api/minimax/models`

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "speech-01-turbo",
      "name": "Turbo模型",
      "description": "快速高质量语音合成"
    }
  ]
}
```

### 3. 获取MiniMax音色

**GET** `/api/minimax/voices`

**响应示例**: 同TTS音色列表接口

---

## 引擎管理接口

### 1. 获取引擎列表

**GET** `/api/engines`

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

### 2. 引擎健康检查

**GET** `/api/engines/health/:engine?`

**响应示例**:
```json
{
  "success": true,
  "data": {
    "minimax": {
      "status": "healthy",
      "voices": 17,
      "lastCheck": "2024-09-24T12:00:00.000Z"
    }
  }
}
```

---

## 音频管理接口

### 1. 获取音频列表

**GET** `/api/audio`

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "filename": "minimax_male_qn_qingse_1234567890.mp3",
      "size": 45492,
      "created": "2024-09-24T12:00:00.000Z",
      "duration": 2.736
    }
  ]
}
```

### 2. 下载音频

**GET** `/api/audio/:filename`

**响应**: 音频文件流

### 3. 删除音频

**DELETE** `/api/audio/:filename`

**响应示例**:
```json
{
  "success": true,
  "message": "文件删除成功"
}
```

---

## 系统接口

### 1. 健康检查

**GET** `/api/health`

**响应示例**:
```json
{
  "status": "healthy",
  "timestamp": "2024-09-24T12:00:00.000Z",
  "version": "1.0.0"
}
```

---

## 使用示例

### JavaScript/Axios 示例

```javascript
// 生成语音
const generateTTS = async (text, voiceId) => {
  try {
    const response = await axios.post('/api/tts/generate', {
      text: text,
      voiceId: voiceId,
      options: {
        engine: 'minimax',
        emotion: 'neutral',
        speed: 1.0
      }
    });

    if (response.data.success) {
      const audioUrl = response.data.data.audioUrl;
      // 播放音频
      const audio = new Audio(audioUrl);
      audio.play();
    }
  } catch (error) {
    console.error('TTS生成失败:', error.response.data);
  }
};

// 流式LLM处理
const processTextStream = async (text, type) => {
  const response = await fetch('/api/llm/process/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, type })
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') return;

        const parsed = JSON.parse(data);
        if (parsed.type === 'delta') {
          // 更新UI显示流式内容
          updateText(parsed.fullText);
        }
      }
    }
  }
};
```

### cURL 示例

```bash
# 生成语音
curl -X POST "http://localhost:3000/api/tts/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "你好，这是测试语音",
    "voiceId": "male-qn-qingse",
    "options": {
      "engine": "minimax",
      "emotion": "neutral"
    }
  }'

# 流式文本处理
curl -N -X POST "http://localhost:3000/api/llm/process/stream" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "今天天气不错",
    "type": "expand"
  }'
```

---

## 注意事项

1. **字符限制**: 单次TTS请求文本长度建议不超过1000字符
2. **并发限制**: 建议控制并发请求数量，避免服务过载
3. **文件清理**: 生成的音频文件建议定期清理，避免磁盘空间不足
4. **错误处理**: 请根据错误码进行相应的错误处理
5. **超时设置**: 建议设置合适的请求超时时间（推荐60-120秒）

## 更新日志

- **v1.0.0** (2024-09-24): 初始版本，支持MiniMax TTS和LLM处理