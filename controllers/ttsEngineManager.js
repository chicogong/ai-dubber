const ttsController = require('./ttsController');
const minimaxController = require('./minimaxController');
const llmController = require('./llmController');

class TTSEngineManager {
  constructor() {
    this.engines = {
      'default': {
        name: '默认TTS',
        controller: ttsController,
        description: '基础的TTS服务，快速稳定',
        features: ['流式传输', 'PCM支持', '基础音色']
      },
      'minimax': {
        name: 'MiniMax TTS',
        controller: minimaxController,
        description: 'MiniMax高质量TTS服务，音色丰富',
        features: ['高音质', '情感控制', '专业音色', '有声书模式']
      }
    };

    this.defaultEngine = 'minimax'; // 优先使用MiniMax
  }

  // 获取引擎控制器
  getEngine(engineType = null) {
    const engine = engineType || this.defaultEngine;

    if (!this.engines[engine]) {
      throw new Error(`Unknown TTS engine: ${engine}`);
    }

    return this.engines[engine].controller;
  }

  // 获取所有可用引擎
  getEngines() {
    return Object.keys(this.engines).map(key => ({
      id: key,
      ...this.engines[key],
      controller: undefined // 不暴露控制器实例
    }));
  }

  // 获取所有音色（合并所有引擎的音色）
  getAllVoices() {
    const allVoices = [];

    Object.keys(this.engines).forEach(engineKey => {
      const engine = this.engines[engineKey];
      const voices = engine.controller.getVoices();

      voices.forEach(voice => {
        allVoices.push({
          ...voice,
          engine: engineKey,
          engineName: engine.name
        });
      });
    });

    return allVoices;
  }

  // 根据音色ID自动选择引擎
  getEngineByVoice(voiceId) {
    for (const [engineKey, engine] of Object.entries(this.engines)) {
      const voices = engine.controller.getVoices();
      if (voices.some(voice => voice.id === voiceId)) {
        return engineKey;
      }
    }

    return this.defaultEngine;
  }

  // 统一的TTS生成接口
  async generateTTS(text, voiceId, options = {}) {
    const engineType = options.engine || this.getEngineByVoice(voiceId);
    const engine = this.getEngine(engineType);

    try {
      const result = await engine.generateTTS(text, voiceId, options);
      return {
        ...result,
        engine: engineType,
        engineName: this.engines[engineType].name
      };
    } catch (error) {
      // 如果指定引擎失败，尝试默认引擎
      if (engineType !== this.defaultEngine) {
        console.warn(`Engine ${engineType} failed, trying default engine:`, error.message);
        const defaultEngine = this.getEngine(this.defaultEngine);
        const result = await defaultEngine.generateTTS(text, voiceId, options);
        return {
          ...result,
          engine: this.defaultEngine,
          engineName: this.engines[this.defaultEngine].name,
          fallback: true
        };
      }
      throw error;
    }
  }

  // 统一的流式TTS接口
  async streamTTS(text, voiceId, res, options = {}) {
    const engineType = options.engine || this.getEngineByVoice(voiceId);
    const engine = this.getEngine(engineType);

    try {
      return await engine.streamTTS(text, voiceId, res, options);
    } catch (error) {
      // 流式传输失败时不回退，直接抛出错误
      throw error;
    }
  }

  // 统一的批量TTS接口
  async batchGenerateTTS(items, progressCallback) {
    const results = [];

    for (let i = 0; i < items.length; i++) {
      const { text, voiceId, options } = items[i];
      const engineType = options?.engine || this.getEngineByVoice(voiceId);

      try {
        const result = await this.generateTTS(text, voiceId, { ...options, engine: engineType });
        results.push({
          index: i,
          ...result,
          text: text.substring(0, 50) + (text.length > 50 ? '...' : '')
        });
      } catch (error) {
        results.push({
          index: i,
          success: false,
          error: error.message,
          text: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
          engine: engineType
        });
      }

      if (progressCallback) {
        progressCallback((i + 1) / items.length);
      }

      // 控制请求频率
      await this.delay(500);
    }

    return results;
  }

  // LLM文本处理
  async processText(text, type, options = {}) {
    return await llmController.processText(text, type, options);
  }

  async generateContent(prompt, options = {}) {
    return await llmController.generateContent(prompt, options);
  }

  async batchProcessText(items, progressCallback) {
    return await llmController.batchProcessText(items, progressCallback);
  }

  // 获取LLM处理模板
  getLLMTemplates() {
    return llmController.getTemplates();
  }

  // 引擎健康检查
  async healthCheck(engineType = null) {
    const engines = engineType ? [engineType] : Object.keys(this.engines);
    const results = {};

    for (const engine of engines) {
      try {
        const controller = this.getEngine(engine);

        // 尝试获取音色列表作为健康检查
        const voices = controller.getVoices();

        results[engine] = {
          status: 'healthy',
          name: this.engines[engine].name,
          voiceCount: voices.length,
          features: this.engines[engine].features
        };
      } catch (error) {
        results[engine] = {
          status: 'error',
          name: this.engines[engine].name,
          error: error.message
        };
      }
    }

    return results;
  }

  // 获取引擎统计信息
  getEngineStats() {
    const stats = {};

    Object.keys(this.engines).forEach(engineKey => {
      const engine = this.engines[engineKey];
      const voices = engine.controller.getVoices();

      stats[engineKey] = {
        name: engine.name,
        description: engine.description,
        features: engine.features,
        voiceCount: voices.length,
        maleVoices: voices.filter(v => v.gender === 'male').length,
        femaleVoices: voices.filter(v => v.gender === 'female').length
      };
    });

    return stats;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new TTSEngineManager();