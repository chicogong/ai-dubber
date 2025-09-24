const express = require('express');
const router = express.Router();
const ttsEngineManager = require('../controllers/ttsEngineManager');
const textProcessor = require('../controllers/textProcessor');

router.get('/voices', (req, res) => {
  try {
    const voices = ttsEngineManager.getAllVoices();
    res.json({
      code: 200,
      msg: '获取音色列表成功',
      data: voices
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.post('/generate', async (req, res) => {
  const { text, voiceId, engine, options = {} } = req.body;
  const { speed, pitch, volume, emotion } = options;

  if (!text || !voiceId) {
    return res.status(200).json({
      code: 400,
      msg: '文本和音色ID不能为空',
      data: null
    });
  }

  if (text.length > 5000) {
    return res.status(200).json({
      code: 400,
      msg: '文本过长（最多5000字符）',
      data: null
    });
  }

  try {
    const result = await ttsEngineManager.generateTTS(text, voiceId, {
      engine,
      speed,
      pitch,
      volume,
      emotion
    });
    res.json({
      code: 200,
      msg: '语音生成成功',
      data: result
    });
  } catch (error) {
    console.error('TTS Generation Error:', error);
    res.status(200).json({
      code: 500,
      msg: '语音生成失败',
      data: null
    });
  }
});

router.post('/stream', async (req, res) => {
  const { text, voiceId, engine, options = {} } = req.body;
  const { speed, pitch, volume, emotion } = options;

  if (!text || !voiceId) {
    return res.status(200).json({
      code: 400,
      msg: '文本和音色ID不能为空',
      data: null
    });
  }

  try {
    await ttsEngineManager.streamTTS(text, voiceId, res, {
      engine,
      speed,
      pitch,
      volume,
      emotion
    });
  } catch (error) {
    console.error('TTS Stream Error:', error);
    if (!res.headersSent) {
      res.status(200).json({
        code: 500,
        msg: '音频流生成失败',
        data: null
      });
    }
  }
});

router.post('/batch', async (req, res) => {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(200).json({
      code: 400,
      msg: '批量处理项目不能为空',
      data: null
    });
  }

  if (items.length > 10) {
    return res.status(200).json({
      code: 400,
      msg: '批量项目过多（最多10个）',
      data: null
    });
  }

  try {
    const progressCallback = (progress) => {
      console.log(`TTS batch progress: ${Math.round(progress * 100)}%`);
    };

    const results = await ttsEngineManager.batchGenerateTTS(items, progressCallback);
    res.json({
      code: 200,
      msg: '批量处理完成',
      data: {
        total: results.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        results
      }
    });
  } catch (error) {
    console.error('Batch TTS Error:', error);
    res.status(200).json({
      code: 500,
      msg: '批量处理失败',
      data: null
    });
  }
});

// 文本预处理端点
router.post('/preprocess', (req, res) => {
  const { text, options = {} } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const processed = textProcessor.process(text, options);
    const duration = textProcessor.estimateDuration(processed);

    res.status(200).json({
      code: 200,
      msg: '文本处理成功',
      data: {
        original: text,
        processed: processed,
        duration: duration,
        charCount: processed.length
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '文本处理失败',
      data: null
    });
  }
});

// 文本分段端点
router.post('/segment', (req, res) => {
  const { text, maxLength = 500 } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const segments = textProcessor.segmentText(text, maxLength);
    const totalDuration = segments.reduce((sum, seg) => {
      return sum + textProcessor.estimateDuration(seg);
    }, 0);

    res.status(200).json({
      code: 200,
      msg: '文本分段成功',
      data: {
        segments: segments.map((seg, index) => ({
          index: index + 1,
          text: seg,
          charCount: seg.length,
          duration: textProcessor.estimateDuration(seg)
        })),
        totalSegments: segments.length,
        totalDuration: totalDuration,
        totalChars: text.length
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '文本分段失败',
      data: null
    });
  }
});

module.exports = router;