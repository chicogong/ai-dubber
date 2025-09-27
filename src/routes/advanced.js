/**
 * @file advanced.js
 * @description Advanced TTS features routes
 */

const express = require('express');
const router = express.Router();
const advancedTTSController = require('../controllers/advancedTTSController');

/**
 * Generate TTS with advanced emotion and style control
 */
router.post('/generate', async (req, res) => {
  const {
    text,
    voiceId,
    emotion,
    emotionIntensity,
    style,
    role,
    customSpeed,
    customPitch,
    customVolume
  } = req.body;

  if (!text || !voiceId) {
    return res.status(200).json({
      code: 400,
      msg: '文本和音色ID不能为空',
      data: null
    });
  }

  try {
    const result = await advancedTTSController.generateAdvancedTTS(text, voiceId, {
      emotion,
      emotionIntensity,
      style,
      role,
      customSpeed,
      customPitch,
      customVolume
    });

    res.json({
      code: 200,
      msg: '高级语音生成成功',
      data: result
    });
  } catch (error) {
    console.error('Advanced TTS Error:', error);
    res.status(200).json({
      code: 500,
      msg: '高级语音生成失败: ' + error.message,
      data: null
    });
  }
});

/**
 * Parse and process SSML-like markup
 */
router.post('/parse-ssml', (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const result = advancedTTSController.parseSSMLMarkup(text);
    res.json({
      code: 200,
      msg: 'SSML解析成功',
      data: result
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: 'SSML解析失败: ' + error.message,
      data: null
    });
  }
});

/**
 * Multi-speaker dialogue generation
 */
router.post('/dialogue', async (req, res) => {
  const { dialogues } = req.body;

  if (!dialogues || !Array.isArray(dialogues) || dialogues.length === 0) {
    return res.status(200).json({
      code: 400,
      msg: '对话数据不能为空',
      data: null
    });
  }

  try {
    const results = await advancedTTSController.generateMultiSpeakerDialogue(dialogues);
    res.json({
      code: 200,
      msg: '多人对话生成成功',
      data: {
        total: results.length,
        successful: results.filter(r => r.success !== false).length,
        dialogues: results
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '多人对话生成失败: ' + error.message,
      data: null
    });
  }
});

/**
 * Create voice by description ("捏声音" feature)
 */
router.post('/create-voice', (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(200).json({
      code: 400,
      msg: '声音描述不能为空',
      data: null
    });
  }

  try {
    const voiceConfig = advancedTTSController.createVoiceByDescription(description);
    res.json({
      code: 200,
      msg: '声音配置生成成功',
      data: voiceConfig
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '声音配置生成失败: ' + error.message,
      data: null
    });
  }
});

/**
 * Get feature compatibility info
 */
router.get('/compatibility', (_, res) => {
  res.json({
    code: 200,
    msg: '获取功能兼容性信息成功',
    data: {
      supported: {
        emotions: ['neutral', 'happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised'],
        parameters: ['speed', 'pitch', 'volume'],
        features: ['text_preprocessing', 'emotion_control', 'streaming']
      },
      simulated: {
        emotions: ['gentle', 'serious', 'playful'],
        features: ['voice_styles', 'role_transfer', 'ssml_partial']
      },
      unsupported: {
        features: ['voice_cloning', 'real_time_voice_change', 'multi_speaker_single_request']
      },
      recommendations: [
        '使用情感+参数组合获得最佳效果',
        '文本预处理可提升自然度',
        '批量生成时使用不同参数组合模拟多样性'
      ]
    }
  });
});

/**
 * Get emotion system configuration
 */
router.get('/emotions', (_, res) => {
  res.json({
    code: 200,
    msg: '获取情感系统成功',
    data: {
      emotions: Object.keys(advancedTTSController.emotionSystem).map(key => ({
        id: key,
        ...advancedTTSController.emotionSystem[key]
      }))
    }
  });
});

/**
 * Get voice styles
 */
router.get('/styles', (_, res) => {
  res.json({
    code: 200,
    msg: '获取声音风格成功',
    data: {
      styles: Object.keys(advancedTTSController.voiceStyles).map(key => ({
        id: key,
        ...advancedTTSController.voiceStyles[key]
      }))
    }
  });
});

/**
 * Get role transfer options
 */
router.get('/roles', (_, res) => {
  res.json({
    code: 200,
    msg: '获取角色迁移选项成功',
    data: {
      roles: Object.keys(advancedTTSController.roleTransfer).map(key => ({
        id: key,
        ...advancedTTSController.roleTransfer[key]
      }))
    }
  });
});

module.exports = router;