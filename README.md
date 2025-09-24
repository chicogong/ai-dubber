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
# 生成配音
curl -X POST http://localhost:3000/api/tts/generate \
  -H "Content-Type: application/json" \
  -d '{"text": "你好", "voiceId": "male-qn-qingse"}'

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

## License

MIT