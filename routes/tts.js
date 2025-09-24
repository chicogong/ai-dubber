const express = require('express');
const router = express.Router();
const ttsController = require('../controllers/ttsController');

router.get('/voices', (req, res) => {
  const voices = ttsController.getVoices();
  res.json(voices);
});

router.post('/generate', async (req, res) => {
  const { text, voiceId, speed, pitch, volume } = req.body;

  if (!text || !voiceId) {
    return res.status(400).json({ error: 'Text and voiceId are required' });
  }

  if (text.length > 5000) {
    return res.status(400).json({ error: 'Text is too long (max 5000 characters)' });
  }

  try {
    const result = await ttsController.generateTTS(text, voiceId, {
      speed, pitch, volume
    });
    res.json(result);
  } catch (error) {
    console.error('TTS Generation Error:', error);
    res.status(500).json({
      error: 'Failed to generate audio',
      details: error.message
    });
  }
});

router.post('/stream', async (req, res) => {
  const { text, voiceId, speed, pitch, volume } = req.body;

  if (!text || !voiceId) {
    return res.status(400).json({ error: 'Text and voiceId are required' });
  }

  try {
    await ttsController.streamTTS(text, voiceId, res, {
      speed, pitch, volume
    });
  } catch (error) {
    console.error('TTS Stream Error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Failed to stream audio',
        details: error.message
      });
    }
  }
});

router.post('/batch', async (req, res) => {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items array is required' });
  }

  if (items.length > 10) {
    return res.status(400).json({ error: 'Too many items (max 10)' });
  }

  try {
    const results = await ttsController.batchGenerateTTS(items);
    res.json({
      success: true,
      total: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results
    });
  } catch (error) {
    console.error('Batch TTS Error:', error);
    res.status(500).json({
      error: 'Failed to process batch',
      details: error.message
    });
  }
});

module.exports = router;