const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const ttsRoutes = require('./src/routes/tts');
const audioRoutes = require('./src/routes/audio');
const enginesRoutes = require('./src/routes/engines');
const llmRoutes = require('./src/routes/llm');
const minimaxRoutes = require('./src/routes/minimax');
const editorRoutes = require('./src/routes/editor');
const { errorHandler } = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/audio', express.static('audio'));

// 确保目录存在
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
app.use('/api/editor', editorRoutes);
app.use('/api/advanced', require('./src/routes/advanced'));

app.get('/api/health', (req, res) => {
  res.json({
    code: 200,
    msg: '系统健康检查成功',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    }
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404错误处理
app.use('*', (req, res, next) => {
  const { AppError } = require('./src/middleware/errorHandler');
  next(new AppError(`路径 ${req.originalUrl} 不存在`, 404));
});

// 统一错误处理中间件
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 AI配音平台已启动`);
  console.log(`🌐 访问地址: http://localhost:${PORT}`);
  console.log(`🎯 MiniMax TTS API: ${process.env.MINIMAX_TTS_API_URL || '未配置'}`);
  console.log(`🤖 LLM API: ${process.env.LLM_BASE_API_URL || '未配置'}`);
  console.log(`📁 音频目录: ${path.join(__dirname, 'audio')}`);
});