const express = require('express');
const router = express.Router();
const minimaxController = require('../controllers/minimaxController');

router.get('/emotions', (req, res) => {
  try {
    const emotions = minimaxController.getEmotions();
    res.json({
      success: true,
      data: emotions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/models', (req, res) => {
  try {
    const models = minimaxController.getModels();
    res.json({
      success: true,
      data: models
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get('/voices', (req, res) => {
  try {
    const voices = minimaxController.getVoices();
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

module.exports = router;