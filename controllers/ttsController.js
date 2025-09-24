const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const TTS_BASE_URL = process.env.TTS_BASE_URL;
const TTS_API_KEY = process.env.TTS_API_KEY;
const TTS_SDKAPPID = parseInt(process.env.TTS_SDKAPPID);

class TTSController {
  constructor() {
    this.voiceOptions = [
      { id: 'female-yuelan-xiaobang-1000003', name: '月兰', gender: 'female', description: '温柔女声' },
      { id: 'male-kefu-xiaoxu', name: '小徐', gender: 'male', description: '客服男声' },
      { id: 'female-shaonv', name: '少女音', gender: 'female', description: '活泼少女' },
      { id: 'male-qingnian', name: '青年男声', gender: 'male', description: '青年男声' },
      { id: 'female-yujie', name: '御姐音', gender: 'female', description: '成熟女声' },
      { id: 'male-chenwen', name: '沉稳男声', gender: 'male', description: '沉稳男声' },
      { id: 'female-tianmei', name: '甜美女声', gender: 'female', description: '甜美女声' },
      { id: 'male-cixiang', name: '磁性男声', gender: 'male', description: '磁性男声' }
    ];
  }

  async generateTTS(text, voiceId, options = {}) {
    const { speed = 1.0, pitch = 1.0, volume = 1.0 } = options;
    const requestId = uuidv4();
    const outputFilename = `tts_${voiceId}_${Date.now()}.wav`;
    const outputPath = path.join('audio', outputFilename);

    try {
      const response = await axios.post(
        `${TTS_BASE_URL}/api/v1/tts/stream`,
        {
          voice_id: voiceId,
          text: text,
          sdkappid: TTS_SDKAPPID,
          speed: speed,
          pitch: pitch,
          volume: volume
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'audio/wav',
            'X-Request-Id': requestId,
            'Authorization': `Bearer ${TTS_API_KEY}`
          },
          responseType: 'stream',
          timeout: 30000
        }
      );

      return new Promise((resolve, reject) => {
        const writer = fs.createWriteStream(outputPath);

        response.data.pipe(writer);

        writer.on('finish', () => {
          const stats = fs.statSync(outputPath);
          resolve({
            success: true,
            audioUrl: `/audio/${outputFilename}`,
            filename: outputFilename,
            requestId: requestId,
            size: stats.size,
            duration: this.estimateDuration(stats.size)
          });
        });

        writer.on('error', reject);
      });
    } catch (error) {
      throw new Error(`TTS generation failed: ${error.message}`);
    }
  }

  async streamTTS(text, voiceId, res, options = {}) {
    const { speed = 1.0, pitch = 1.0, volume = 1.0 } = options;
    const requestId = uuidv4();

    try {
      const response = await axios.post(
        `${TTS_BASE_URL}/api/v1/tts/stream`,
        {
          voice_id: voiceId,
          text: text,
          sdkappid: TTS_SDKAPPID,
          speed: speed,
          pitch: pitch,
          volume: volume
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'audio/wav',
            'X-Request-Id': requestId,
            'Authorization': `Bearer ${TTS_API_KEY}`
          },
          responseType: 'stream',
          timeout: 30000
        }
      );

      // 获取响应头信息
      const sampleRate = response.headers['x-sample-rate'] || '24000';

      res.set({
        'Content-Type': 'audio/wav',
        'X-Request-Id': requestId,
        'X-Sample-Rate': sampleRate,
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'X-Request-Id,X-Sample-Rate'
      });

      // 流式传输PCM数据
      response.data.on('data', (chunk) => {
        res.write(chunk);
      });

      response.data.on('end', () => {
        res.end();
      });

      response.data.on('error', (error) => {
        console.error('Stream error:', error);
        if (!res.headersSent) {
          res.status(500).end();
        }
      });

    } catch (error) {
      throw new Error(`TTS streaming failed: ${error.message}`);
    }
  }

  async batchGenerateTTS(items, progressCallback) {
    const results = [];

    for (let i = 0; i < items.length; i++) {
      const { text, voiceId, options } = items[i];

      try {
        const result = await this.generateTTS(text, voiceId, options);
        results.push({
          index: i,
          ...result,
          text: text.substring(0, 50) + (text.length > 50 ? '...' : '')
        });

        if (progressCallback) {
          progressCallback((i + 1) / items.length);
        }
      } catch (error) {
        results.push({
          index: i,
          success: false,
          error: error.message,
          text: text.substring(0, 50) + (text.length > 50 ? '...' : '')
        });
      }

      await this.delay(500);
    }

    return results;
  }

  getVoices() {
    return this.voiceOptions;
  }

  estimateDuration(fileSize) {
    return Math.round(fileSize / (24000 * 2) * 10) / 10;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new TTSController();