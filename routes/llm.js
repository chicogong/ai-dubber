const express = require('express');
const router = express.Router();
const ttsEngineManager = require('../controllers/ttsEngineManager');

router.get('/templates', (req, res) => {
  try {
    const templates = ttsEngineManager.getLLMTemplates();
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/process', async (req, res) => {
  try {
    const { text, type, options = {} } = req.body;

    if (!text || !type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: text, type'
      });
    }

    const result = await ttsEngineManager.processText(text, type, options);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/generate', async (req, res) => {
  try {
    const { prompt, options = {} } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: prompt'
      });
    }

    const result = await ttsEngineManager.generateContent(prompt, options);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/batch', async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: items (array)'
      });
    }

    const progressCallback = (progress) => {
      // 可以通过WebSocket发送进度更新
      console.log(`LLM batch progress: ${Math.round(progress * 100)}%`);
    };

    const results = await ttsEngineManager.batchProcessText(items, progressCallback);
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;