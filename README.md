# AI配音平台

一个基于Node.js和Vue.js的智能文字转语音平台，支持多种音色和实时配音生成。

## 功能特性

- 🎤 多种音色选择（男声/女声）
- 📝 支持长文本转语音
- 🎛️ 语速、音调、音量调节
- ⚡ **流式PCM传输**：实时音频生成和播放
- 🔊 双重试听模式：流式试听 + 快速预览
- 📦 批量文本处理（最多10条）
- 🗂️ 项目管理和音频文件管理
- 📚 历史记录管理和下载
- 📁 脚本文件导入（txt、docx、srt）
- 📱 响应式设计，支持移动端

## 技术栈

- **后端**: Node.js + Express
- **前端**: Vue.js 3 + HTML5 + CSS3
- **TTS服务**: 腾讯云TTS API

## 快速开始

### 1. 环境准备

确保已安装 Node.js (推荐 v16+)

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env` 文件并修改配置：

```bash
# TTS API Configuration
TTS_BASE_URL=http://ss4.devcloud.woa.com:8010
TTS_API_KEY=your-api-key
TTS_SDKAPPID=your-sdk-app-id

# Server Configuration
PORT=3000
```

### 4. 启动服务

```bash
npm start
```

### 5. 访问应用

打开浏览器访问：http://localhost:3000

## API 接口

### TTS相关接口

- `GET /api/tts/voices` - 获取可用音色列表
- `POST /api/tts/generate` - 生成配音文件
- `POST /api/tts/stream` - **流式生成配音**（实时PCM传输）
- `POST /api/tts/batch` - 批量生成配音

### 流式传输特性

- ✨ **零延迟播放**：边生成边播放，无需等待完整文件
- 📡 **PCM数据流**：直接传输音频数据，降低延迟
- 🎛️ **参数支持**：流式模式同样支持语速、音调、音量调节
- 📱 **浏览器兼容**：使用Web Audio API实现流式播放

### 音频管理接口

- `GET /api/audio/list` - 获取音频文件列表
- `DELETE /api/audio/:filename` - 删除音频文件
- `GET /api/audio/download/:filename` - 下载音频文件
- `DELETE /api/audio/clear` - 清空所有音频文件

## 项目结构

```
ai-dubber/
├── controllers/           # 控制器
│   └── ttsController.js
├── routes/               # 路由
│   ├── tts.js
│   └── audio.js
├── public/               # 前端文件
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── audio/                # 生成的音频文件
├── uploads/              # 上传文件
├── server.js            # 主服务器文件
├── package.json
└── .env                 # 环境配置
```

## 开发模式

使用 nodemon 进行开发：

```bash
npm run dev
```

## 部署

1. 设置生产环境变量
2. 运行 `npm start`
3. 配置反向代理（可选）

## License

MIT
