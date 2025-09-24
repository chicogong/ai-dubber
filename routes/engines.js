const express = require('express');
const router = express.Router();
const ttsEngineManager = require('../controllers/ttsEngineManager');

router.get('/', (req, res) => {
  try {
    const engines = ttsEngineManager.getEngines();
    res.json({
      success: true,
      data: engines
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/status', async (req, res) => {
  try {
    const status = await ttsEngineManager.healthCheck();
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/stats', (req, res) => {
  try {
    const stats = ttsEngineManager.getEngineStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/health/:engine?', async (req, res) => {
  try {
    const { engine } = req.params;
    const health = await ttsEngineManager.healthCheck(engine);
    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;