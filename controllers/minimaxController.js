/**
 * @file minimaxController.js
 * @description MiniMax TTS API integration controller
 * @version 2.0.0
 * @author AI Dubber Platform
 */

// Dependencies
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const textProcessor = require('./textProcessor');

// Configuration
const CONFIG = {
  BASE_URL: process.env.MINIMAX_TTS_API_URL || 'https://api.minimaxi.com/v1/t2a_v2',
  API_KEY: process.env.MINIMAX_TTS_API_KEY,
  GROUP_ID: process.env.MINIMAX_TTS_GROUP_ID,
  MODEL: process.env.MINIMAX_TTS_MODEL || 'speech-01-turbo',
  AUDIO_SETTINGS: {
    SAMPLE_RATE: 32000,
    BITRATE: 128000,
    FORMAT: 'mp3'
  }
};

/**
 * MiniMax TTS Controller
 * Handles text-to-speech generation using MiniMax API
 */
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

    // 智能文本处理
    const processOptions = {
      autoPause: true,
      processNumbers: true,
      processDates: true,
      emphasisMarker: true
    };
    text = textProcessor.process(text, processOptions);

    try {
      const requestBody = {
        model: CONFIG.MODEL,
        text: text,
        stream: false,
        voice_setting: {
          voice_id: voiceId,
          speed: speed,
          vol: volume,
          pitch: Math.round(pitch * 12),
          emotion: emotion
        },
        audio_setting: {
          sample_rate: CONFIG.AUDIO_SETTINGS.SAMPLE_RATE,
          bitrate: CONFIG.AUDIO_SETTINGS.BITRATE,
          format: CONFIG.AUDIO_SETTINGS.FORMAT
        }
      };

      const response = await axios.post(
        `${CONFIG.BASE_URL}?GroupId=${CONFIG.GROUP_ID}`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.API_KEY}`
          },
          timeout: 60000
        }
      );

      if (response.data && response.data.data && response.data.data.audio) {
        // 处理音频数据编码
        const audioData = response.data.data.audio;
        let audioBase64;
        let audioSize;

        // 自动检测编码格式
        if (/^[0-9A-Fa-f]+$/.test(audioData.substring(0, 100))) {
          // Hex编码，转换为base64
          const audioBuffer = Buffer.from(audioData, 'hex');
          audioBase64 = audioBuffer.toString('base64');
          audioSize = audioBuffer.length;
        } else {
          // 已经是base64格式
          audioBase64 = audioData;
          audioSize = Math.floor((audioData.length * 3) / 4);
        }

        const extraInfo = response.data.extra_info || {};

        return {
          success: true,
          audio: audioBase64,  // 直接返回base64音频数据
          mimeType: 'audio/mpeg',
          requestId: requestId,
          size: audioSize,
          duration: extraInfo.audio_length ? extraInfo.audio_length / 1000 : this.estimateDuration(audioSize),
          provider: 'minimax',
          model: CONFIG.MODEL,
          voice_id: voiceId,
          sample_rate: extraInfo.audio_sample_rate || CONFIG.AUDIO_SETTINGS.SAMPLE_RATE,
          format: extraInfo.audio_format || CONFIG.AUDIO_SETTINGS.FORMAT,
          usage_characters: extraInfo.usage_characters || text.length
        };
      }

      throw new Error('No audio data received from MiniMax API');

    } catch (error) {
      // 处理API错误
      if (error.response?.data) {
        const errorData = error.response.data;
        if (errorData.error && errorData.error.message) {
          throw new Error(`MiniMax API Error: ${errorData.error.message}`);
        }
      }

      throw new Error(`MiniMax TTS generation failed: ${error.message}`);
    }
  }

  /**
   * Stream TTS audio in real-time
   * @param {string} text - Text to convert
   * @param {string} voiceId - Voice identifier
   * @param {Response} res - Express response object
   * @param {Object} options - Optional parameters
   */
  async streamTTS(text, voiceId, res, options = {}) {
    const { speed = 1.0, pitch = 0, volume = 1.0, emotion = 'neutral' } = options;

    try {
      const requestBody = {
        model: CONFIG.MODEL,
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
          sample_rate: CONFIG.AUDIO_SETTINGS.SAMPLE_RATE,
          bitrate: CONFIG.AUDIO_SETTINGS.BITRATE,
          format: CONFIG.AUDIO_SETTINGS.FORMAT
        },
        stream_options: {
          exclude_aggregated_audio: false
        }
      };

      const response = await axios.post(
        `${CONFIG.BASE_URL}?GroupId=${CONFIG.GROUP_ID}`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.API_KEY}`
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

  /**
   * Batch generate multiple TTS audios
   * @param {Array} items - Array of {text, voiceId, options}
   * @param {Function} progressCallback - Progress callback function
   * @returns {Promise<Array>} Results array
   */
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

      // MiniMax API有更严格的限流，增加等待时间
      await this.delay(1000);
    }

    return results;
  }

  /**
   * Get available voice options
   * @returns {Array} List of voice options
   */
  getVoices() {
    return this.voiceOptions;
  }

  /**
   * Get supported emotion types
   * @returns {Array} List of emotion options
   */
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

  /**
   * Get supported TTS models
   * @returns {Array} List of model options
   */
  getModels() {
    return [
      { id: 'speech-01-turbo', name: 'Speech-01-Turbo', description: '快速生成，性能出色' }
    ];
  }

  /**
   * Estimate audio duration based on file size
   * @param {number} fileSize - File size in bytes
   * @param {string} format - Audio format (mp3/pcm)
   * @returns {number} Estimated duration in seconds
   */
  estimateDuration(fileSize, format = 'mp3') {
    if (format === 'mp3') {
      // MP3格式: 128kbps = 16KB/s
      return Math.round(fileSize / 16000 * 10) / 10;
    }
    // PCM格式: 32kHz * 16bit = 64KB/s
    return Math.round(fileSize / 64000 * 10) / 10;
  }

  /**
   * Utility: delay execution
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise} Promise that resolves after delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new MiniMaxController();