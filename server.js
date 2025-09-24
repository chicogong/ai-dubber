const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const ttsRoutes = require('./routes/tts');
const audioRoutes = require('./routes/audio');
const enginesRoutes = require('./routes/engines');
const llmRoutes = require('./routes/llm');
const minimaxRoutes = require('./routes/minimax');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/audio', express.static('audio'));

app.get('/API.md', (req, res) => {
  res.sendFile(path.join(__dirname, 'API.md'));
});

if (!fs.existsSync('audio')) {
  fs.mkdirSync('audio');
}

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

app.use('/api/tts', ttsRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/engines', enginesRoutes);
app.use('/api/llm', llmRoutes);
app.use('/api/minimax', minimaxRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 AI配音平台已启动`);
  console.log(`🌐 访问地址: http://localhost:${PORT}`);
  console.log(`🎯 默认TTS API: ${process.env.TTS_BASE_URL}`);
  console.log(`🎯 MiniMax TTS API: ${process.env.MINIMAX_TTS_API_URL}`);
  console.log(`🤖 LLM API: ${process.env.LLM_BASE_API_URL}`);
  console.log(`📁 音频目录: ${path.join(__dirname, 'audio')}`);
  console.log(`📋 API文档: http://localhost:${PORT}/API.md`);
});