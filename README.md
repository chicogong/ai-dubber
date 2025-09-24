# AI配音平台

基于MiniMax TTS的AI配音平台，简单易用。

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

- 17种专业音色
- 7种情感控制
- 智能文本处理（自动处理日期、电话、停顿）
- 文本分段（长文本自动分段）
- 参数调节（语速、音调、音量）

## API示例

```bash
# 生成配音
curl -X POST http://localhost:3000/api/tts/generate \
  -H "Content-Type: application/json" \
  -d '{"text": "你好", "voiceId": "male-qn-qingse"}'

# 文本预处理
curl -X POST http://localhost:3000/api/tts/preprocess \
  -H "Content-Type: application/json" \
  -d '{"text": "今天2024-11-25"}'

# 文本分段
curl -X POST http://localhost:3000/api/tts/segment \
  -H "Content-Type: application/json" \
  -d '{"text": "长文本...", "maxLength": 500}'
```

## 文本标记

- `{p1}` `{p2}` `{p3}` - 停顿控制
- `**文字**` - 强调

## License

MIT