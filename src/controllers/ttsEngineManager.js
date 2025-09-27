const minimaxController = require('./minimaxController');
const llmController = require('./llmController');

class TTSEngineManager {
  constructor() {
    // 直接使用MiniMax作为唯一的TTS引擎
    this.ttsEngine = minimaxController;
  }

  // 获取所有音色
  getAllVoices() {
    return this.ttsEngine.getVoices();
  }

  // 生成TTS
  async generateTTS(text, voiceId, options = {}) {
    return await this.ttsEngine.generateTTS(text, voiceId, options);
  }

  // 流式TTS
  async streamTTS(text, voiceId, res, options = {}) {
    return await this.ttsEngine.streamTTS(text, voiceId, res, options);
  }

  // 批量生成TTS
  async batchGenerateTTS(items, progressCallback) {
    const results = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      try {
        const result = await this.generateTTS(item.text, item.voiceId, item.options);
        results.push({
          ...item,
          success: true,
          ...result
        });
      } catch (error) {
        results.push({
          ...item,
          success: false,
          error: error.message
        });
      }

      if (progressCallback) {
        progressCallback((i + 1) / items.length);
      }
    }

    return results;
  }

  // LLM相关功能
  getLLMTemplates() {
    return llmController.getTemplates();
  }

  async processText(text, type, options = {}) {
    return await llmController.processText(text, type, options);
  }

  async generateContent(prompt, options = {}) {
    return await llmController.generateContent(prompt, options);
  }

  async batchProcessText(items, progressCallback) {
    return await llmController.batchProcessText(items, progressCallback);
  }

  // MiniMax特有功能
  getEmotions() {
    return this.ttsEngine.getEmotions();
  }

  getModels() {
    return this.ttsEngine.getModels();
  }

  // 引擎信息（简化版）
  getEngines() {
    return [{
      id: 'minimax',
      name: 'MiniMax TTS',
      description: '高质量AI语音合成',
      features: ['高音质', '情感控制', '专业音色', '流式传输']
    }];
  }

  // 健康检查
  async healthCheck() {
    try {
      const voices = this.getAllVoices();
      return {
        status: 'healthy',
        engine: 'minimax',
        voiceCount: voices.length
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        engine: 'minimax',
        error: error.message
      };
    }
  }

  // 统计信息
  getEngineStats() {
    return {
      activeEngine: 'minimax',
      totalVoices: this.getAllVoices().length,
      emotionsSupported: this.getEmotions().length,
      modelsAvailable: this.getModels().length
    };
  }
}

module.exports = new TTSEngineManager();