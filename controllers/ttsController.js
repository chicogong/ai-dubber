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
        const audioChunks = [];

        response.data.on('data', (chunk) => {
          audioChunks.push(chunk);
        });

        response.data.on('end', () => {
          try {
            // 合并所有PCM数据
            const totalAudio = Buffer.concat(audioChunks);

            // 获取采样率
            const sampleRate = parseInt(response.headers['x-sample-rate'] || '24000');

            // 创建WAV文件头
            const wavHeader = this.createWAVHeader(totalAudio.length, sampleRate);

            // 合并WAV头和PCM数据
            const wavFile = Buffer.concat([wavHeader, totalAudio]);

            // 写入文件
            fs.writeFileSync(outputPath, wavFile);

            const stats = fs.statSync(outputPath);
            resolve({
              success: true,
              audioUrl: `/audio/${outputFilename}`,
              filename: outputFilename,
              requestId: requestId,
              size: stats.size,
              duration: this.estimateDuration(totalAudio.length, sampleRate)
            });
          } catch (error) {
            reject(error);
          }
        });

        response.data.on('error', reject);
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
      const sampleRate = parseInt(response.headers['x-sample-rate'] || '24000');

      res.set({
        'Content-Type': 'audio/wav',
        'X-Request-Id': requestId,
        'X-Sample-Rate': sampleRate.toString(),
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'X-Request-Id,X-Sample-Rate'
      });

      // 收集所有PCM数据块
      const audioChunks = [];

      response.data.on('data', (chunk) => {
        audioChunks.push(chunk);
      });

      response.data.on('end', () => {
        try {
          // 合并所有音频数据
          const totalAudio = Buffer.concat(audioChunks);

          // 创建WAV文件头
          const wavHeader = this.createWAVHeader(totalAudio.length, sampleRate);

          // 发送WAV文件头 + PCM数据
          res.write(wavHeader);
          res.write(totalAudio);
          res.end();
        } catch (error) {
          console.error('Error creating WAV file:', error);
          res.status(500).end();
        }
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

  // 创建WAV文件头
  createWAVHeader(pcmDataSize, sampleRate = 24000, channels = 1, bitDepth = 16) {
    const blockAlign = channels * (bitDepth / 8);
    const byteRate = sampleRate * blockAlign;
    const wavHeaderSize = 44;
    const fileSize = pcmDataSize + wavHeaderSize - 8;

    const header = Buffer.alloc(44);
    let offset = 0;

    // RIFF chunk descriptor
    header.write('RIFF', offset); offset += 4;
    header.writeUInt32LE(fileSize, offset); offset += 4;
    header.write('WAVE', offset); offset += 4;

    // fmt sub-chunk
    header.write('fmt ', offset); offset += 4;
    header.writeUInt32LE(16, offset); offset += 4; // Subchunk1Size (16 for PCM)
    header.writeUInt16LE(1, offset); offset += 2;  // AudioFormat (1 for PCM)
    header.writeUInt16LE(channels, offset); offset += 2;
    header.writeUInt32LE(sampleRate, offset); offset += 4;
    header.writeUInt32LE(byteRate, offset); offset += 4;
    header.writeUInt16LE(blockAlign, offset); offset += 2;
    header.writeUInt16LE(bitDepth, offset); offset += 2;

    // data sub-chunk
    header.write('data', offset); offset += 4;
    header.writeUInt32LE(pcmDataSize, offset); offset += 4;

    return header;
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

  estimateDuration(pcmSize, sampleRate = 24000) {
    // PCM数据大小 / (采样率 * 字节数/样本) = 秒数
    return Math.round(pcmSize / (sampleRate * 2) * 10) / 10;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new TTSController();