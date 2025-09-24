const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const textProcessor = require('./textProcessor');

const MINIMAX_BASE_URL = process.env.MINIMAX_TTS_API_URL || 'https://api.minimaxi.com/v1/t2a_v2';
const MINIMAX_API_KEY = process.env.MINIMAX_TTS_API_KEY;
const MINIMAX_GROUP_ID = process.env.MINIMAX_TTS_GROUP_ID;
const MINIMAX_MODEL = process.env.MINIMAX_TTS_MODEL || 'speech-01-turbo';

class MiniMaxController {
  constructor() {
    // 基于文档的完整音色列表
    this.voiceOptions = [
      // 主要系统音色
      { id: 'male-qn-qingse', name: '青涩青年', gender: 'male', description: '青涩年轻的男声', provider: 'minimax' },
      { id: 'male-qn-jingying', name: '精英青年', gender: 'male', description: '精英干练的青年男声', provider: 'minimax' },
      { id: 'male-qn-badao', name: '霸道青年', gender: 'male', description: '霸道有力的青年男声', provider: 'minimax' },
      { id: 'male-qn-daishu', name: '呆萌青年', gender: 'male', description: '呆萌可爱的青年男声', provider: 'minimax' },
      { id: 'female-shaonv', name: '少女音', gender: 'female', description: '清新甜美的少女声', provider: 'minimax' },
      { id: 'female-yujie', name: '御姐音', gender: 'female', description: '成熟魅力的御姐声', provider: 'minimax' },
      { id: 'female-chengshu', name: '成熟女性', gender: 'female', description: '温柔成熟的女性声', provider: 'minimax' },
      { id: 'female-tianmei', name: '甜美女性', gender: 'female', description: '甜美温柔的女性声', provider: 'minimax' },

      // 专业主持人音色
      { id: 'presenter_male', name: '男性主持人', gender: 'male', description: '专业的男性主持人声音', provider: 'minimax' },
      { id: 'presenter_female', name: '女性主持人', gender: 'female', description: '专业的女性主持人声音', provider: 'minimax' },

      // 有声书专用音色
      { id: 'audiobook_male_1', name: '男性有声书1', gender: 'male', description: '适合朗读的男声1', provider: 'minimax' },
      { id: 'audiobook_male_2', name: '男性有声书2', gender: 'male', description: '适合朗读的男声2', provider: 'minimax' },
      { id: 'audiobook_female_1', name: '女性有声书1', gender: 'female', description: '适合朗读的女声1', provider: 'minimax' },
      { id: 'audiobook_female_2', name: '女性有声书2', gender: 'female', description: '适合朗读的女声2', provider: 'minimax' },

      // Beta精品音色
      { id: 'male-qn-qingse-jingpin', name: '青涩青年-精品', gender: 'male', description: '精品版青涩青年男声', provider: 'minimax' },
      { id: 'male-qn-jingying-jingpin', name: '精英青年-精品', gender: 'male', description: '精品版精英青年男声', provider: 'minimax' },
      { id: 'male-qn-badao-jingpin', name: '霸道青年-精品', gender: 'male', description: '精品版霸道青年男声', provider: 'minimax' }
    ];
  }

  async generateTTS(text, voiceId, options = {}) {
    const { speed = 1.0, pitch = 0, volume = 1.0, emotion = 'neutral' } = options;
    const requestId = uuidv4();
    const outputFilename = `minimax_${voiceId.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.mp3`;
    const outputPath = path.join('audio', outputFilename);

    // 智能文本处理（替代SSML）
    const processOptions = {
      autoPause: true,
      processNumbers: true,
      processDates: true,
      emphasisMarker: true
    };
    text = textProcessor.process(text, processOptions);
    console.log(`处理后文本: ${text.substring(0, 100)}...`);

    console.log(`MiniMax TTS请求开始 - 音色:${voiceId}, 文本长度:${text.length}, 请求ID:${requestId}`);

    try {
      const requestBody = {
        model: MINIMAX_MODEL,
        text: text,
        stream: false,
        language_boost: 'auto',
        output_format: 'hex',
        voice_setting: {
          voice_id: voiceId,
          speed: speed,
          vol: volume,
          pitch: Math.round(pitch * 12), // 将0-2范围映射到-12到12
          emotion: emotion
        },
        audio_setting: {
          sample_rate: 32000,
          bitrate: 128000,
          format: 'mp3'
        }
      };

      const response = await axios.post(
        `${MINIMAX_BASE_URL}?GroupId=${MINIMAX_GROUP_ID}`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${MINIMAX_API_KEY}`
          },
          timeout: 60000
        }
      );

      if (response.data && response.data.data && response.data.data.audio) {
        // MiniMax返回hex编码的音频数据
        const audioHex = response.data.data.audio;
        const audioBuffer = Buffer.from(audioHex, 'hex');
        fs.writeFileSync(outputPath, audioBuffer);

        const stats = fs.statSync(outputPath);
        const extraInfo = response.data.extra_info || {};

        return {
          success: true,
          audioUrl: `/audio/${outputFilename}`,
          filename: outputFilename,
          requestId: requestId,
          size: stats.size,
          duration: extraInfo.audio_length ? extraInfo.audio_length / 1000 : this.estimateDuration(stats.size),
          provider: 'minimax',
          model: MINIMAX_MODEL,
          voice_id: voiceId,
          sample_rate: extraInfo.audio_sample_rate || 32000,
          format: extraInfo.audio_format || 'mp3',
          usage_characters: extraInfo.usage_characters || text.length
        };
      }

      throw new Error('No audio data received from MiniMax API');

    } catch (error) {
      console.error('MiniMax TTS Error:', error.response?.data || error.message);

      // 处理具体的API错误
      if (error.response?.data) {
        const errorData = error.response.data;
        if (errorData.error && errorData.error.message) {
          throw new Error(`MiniMax API Error: ${errorData.error.message}`);
        }
      }

      throw new Error(`MiniMax TTS generation failed: ${error.message}`);
    }
  }

  async streamTTS(text, voiceId, res, options = {}) {
    const { speed = 1.0, pitch = 0, volume = 1.0, emotion = 'neutral' } = options;

    try {
      const requestBody = {
        model: MINIMAX_MODEL,
        text: text,
        stream: true,
        language_boost: 'auto',
        voice_setting: {
          voice_id: voiceId,
          speed: speed,
          vol: volume,
          pitch: Math.round(pitch * 12),
          emotion: emotion
        },
        audio_setting: {
          sample_rate: 32000,
          bitrate: 128000,
          format: 'mp3'
        },
        stream_options: {
          exclude_aggregated_audio: false
        }
      };

      const response = await axios.post(
        `${MINIMAX_BASE_URL}?GroupId=${MINIMAX_GROUP_ID}`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${MINIMAX_API_KEY}`
          },
          responseType: 'stream',
          timeout: 60000
        }
      );

      res.set({
        'Content-Type': 'audio/mpeg',
        'X-Request-Id': uuidv4(),
        'X-Provider': 'minimax',
        'X-Model': MINIMAX_MODEL,
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'X-Request-Id,X-Provider,X-Model'
      });

      let audioChunks = [];

      response.data.on('data', (chunk) => {
        // 处理Server-Sent Events格式
        const chunkStr = chunk.toString();
        const lines = chunkStr.split('\n');

        for (const line of lines) {
          if (line.startsWith('data:')) {
            const jsonStr = line.substring(5).trim();
            if (jsonStr === '[DONE]' || jsonStr === '') continue;

            try {
              const jsonData = JSON.parse(jsonStr);

              if (jsonData.data && jsonData.data.audio) {
                const audioHex = jsonData.data.audio;
                const audioBuffer = Buffer.from(audioHex, 'hex');
                audioChunks.push(audioBuffer);
                res.write(audioBuffer);
              }
            } catch (parseError) {
              // 忽略空行或不完整的JSON
              if (jsonStr.length > 0) {
                console.warn('Skipping invalid JSON chunk:', jsonStr.substring(0, 50));
              }
            }
          }
        }
      });

      response.data.on('end', () => {
        res.end();
      });

      response.data.on('error', (error) => {
        console.error('MiniMax stream error:', error);
        if (!res.headersSent) {
          res.status(500).end();
        }
      });

    } catch (error) {
      console.error('MiniMax streaming failed:', error);
      throw new Error(`MiniMax streaming failed: ${error.message}`);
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
          text: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
          provider: 'minimax'
        });

        if (progressCallback) {
          progressCallback((i + 1) / items.length);
        }
      } catch (error) {
        results.push({
          index: i,
          success: false,
          error: error.message,
          text: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
          provider: 'minimax'
        });
      }

      // MiniMax API有更严格的限流，增加等待时间
      await this.delay(1000);
    }

    return results;
  }

  getVoices() {
    return this.voiceOptions;
  }

  // 获取支持的情绪列表
  getEmotions() {
    return [
      { id: 'neutral', name: '中性', description: '自然平和的语调' },
      { id: 'happy', name: '高兴', description: '愉快欢乐的语调' },
      { id: 'sad', name: '悲伤', description: '低沉伤感的语调' },
      { id: 'angry', name: '愤怒', description: '激动愤怒的语调' },
      { id: 'fearful', name: '害怕', description: '紧张恐惧的语调' },
      { id: 'disgusted', name: '厌恶', description: '厌恶反感的语调' },
      { id: 'surprised', name: '惊讶', description: '惊讶意外的语调' }
    ];
  }

  // 获取支持的模型列表
  getModels() {
    return [
      { id: 'speech-01-turbo', name: 'Speech-01-Turbo', description: '快速生成，性能出色' }
    ];
  }

  estimateDuration(fileSize, format = 'mp3') {
    // MP3格式的时长估算 (基于128kbps码率)
    if (format === 'mp3') {
      return Math.round(fileSize / 16000 * 10) / 10; // 128kbps = 16KB/s
    }
    // PCM格式的时长估算
    return Math.round(fileSize / (32000 * 2) * 10) / 10; // 32kHz * 16bit
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new MiniMaxController();