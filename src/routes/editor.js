const express = require('express');
const router = express.Router();
const voiceEditor = require('../controllers/voiceEditor');

// 获取拼音标注
router.post('/pinyin', (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const result = voiceEditor.getPinyinAnnotation(text);
    res.json({
      code: 200,
      msg: '拼音标注成功',
      data: result
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '拼音标注失败',
      data: null
    });
  }
});

// 多音字处理
router.post('/polyphonic', (req, res) => {
  const { text, corrections } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    let result = voiceEditor.processPolyphonic(text);

    if (corrections && corrections.length > 0) {
      result = voiceEditor.correctPinyin(result, corrections);
    }

    res.json({
      code: 200,
      msg: '多音字处理成功',
      data: {
        original: text,
        processed: result
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '多音字处理失败',
      data: null
    });
  }
});

// 局部语速调整
router.post('/speed', (req, res) => {
  const { text, segments } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const result = voiceEditor.processLocalSpeed(text, segments || []);
    res.json({
      code: 200,
      msg: '语速调整成功',
      data: {
        original: text,
        processed: result
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '语速调整失败',
      data: null
    });
  }
});

// 停顿和重音处理
router.post('/markers', (req, res) => {
  const { text, markers } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const result = voiceEditor.processPauseAndEmphasis(text, markers || []);
    const duration = voiceEditor.estimateDurationWithMarkers(result);

    res.json({
      code: 200,
      msg: '标记处理成功',
      data: {
        original: text,
        processed: result,
        estimatedDuration: duration
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '标记处理失败',
      data: null
    });
  }
});

// 多角色对话
router.post('/dialogue', (req, res) => {
  const { dialogues } = req.body;

  if (!dialogues || !Array.isArray(dialogues) || dialogues.length === 0) {
    return res.status(200).json({
      code: 400,
      msg: '对话数据不能为空',
      data: null
    });
  }

  try {
    const segments = voiceEditor.processMultiSpeaker(dialogues);
    res.json({
      code: 200,
      msg: '对话处理成功',
      data: {
        segments: segments,
        totalSegments: segments.length
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '对话处理失败',
      data: null
    });
  }
});

// 智能分句
router.post('/segment', (req, res) => {
  const { text, options = {} } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const segments = voiceEditor.smartSegmentation(text, options);
    res.json({
      code: 200,
      msg: '分句成功',
      data: {
        segments: segments,
        totalSegments: segments.length
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '分句失败',
      data: null
    });
  }
});

// 解析文本标记
router.post('/parse', (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const markers = voiceEditor.parseTextMarkers(text);
    res.json({
      code: 200,
      msg: '解析成功',
      data: markers
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: '解析失败',
      data: null
    });
  }
});

// 生成SSML替代标记
router.post('/ssml-alt', (req, res) => {
  const { text, options = {} } = req.body;

  if (!text) {
    return res.status(200).json({
      code: 400,
      msg: '文本不能为空',
      data: null
    });
  }

  try {
    const result = voiceEditor.generateSSMLAlternative(text, options);
    res.json({
      code: 200,
      msg: 'SSML替代标记生成成功',
      data: {
        original: text,
        processed: result
      }
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: 'SSML替代标记生成失败',
      data: null
    });
  }
});

module.exports = router;