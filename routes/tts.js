const express = require('express');
const router = express.Router();
const ttsEngineManager = require('../controllers/ttsEngineManager');

router.get('/voices', (req, res) => {
  try {
    const voices = ttsEngineManager.getAllVoices();
    res.json({
      success: true,
      data: voices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/generate', async (req, res) => {
  const { text, voiceId, engine, options = {} } = req.body;
  const { speed, pitch, volume, emotion } = options;

  if (!text || !voiceId) {
    return res.status(400).json({
      success: false,
      error: 'Text and voiceId are required'
    });
  }

  if (text.length > 5000) {
    return res.status(400).json({
      success: false,
      error: 'Text is too long (max 5000 characters)'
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
      success: true,
      data: result
    });
  } catch (error) {
    console.error('TTS Generation Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate audio',
      details: error.message
    });
  }
});

router.post('/stream', async (req, res) => {
  const { text, voiceId, engine, options = {} } = req.body;
  const { speed, pitch, volume, emotion } = options;

  if (!text || !voiceId) {
    return res.status(400).json({
      success: false,
      error: 'Text and voiceId are required'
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
      res.status(500).json({
        success: false,
        error: 'Failed to stream audio',
        details: error.message
      });
    }
  }
});

router.post('/batch', async (req, res) => {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Items array is required'
    });
  }

  if (items.length > 10) {
    return res.status(400).json({
      success: false,
      error: 'Too many items (max 10)'
    });
  }

  try {
    const progressCallback = (progress) => {
      console.log(`TTS batch progress: ${Math.round(progress * 100)}%`);
    };

    const results = await ttsEngineManager.batchGenerateTTS(items, progressCallback);
    res.json({
      success: true,
      data: {
        total: results.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        results
      }
    });
  } catch (error) {
    console.error('Batch TTS Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process batch',
      details: error.message
    });
  }
});

module.exports = router;