const express = require('express');
const router = express.Router();
const minimaxController = require('../controllers/minimaxController');

router.get('/emotions', (req, res) => {
  try {
    const emotions = minimaxController.getEmotions();
    res.status(200).json({
      code: 200,
      msg: '获取MiniMax情绪列表成功',
      data: emotions
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.get('/models', (req, res) => {
  try {
    const models = minimaxController.getModels();
    res.status(200).json({
      code: 200,
      msg: '获取MiniMax模型列表成功',
      data: models
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.get('/voices', (req, res) => {
  try {
    const voices = minimaxController.getVoices();
    res.status(200).json({
      code: 200,
      msg: '获取MiniMax音色列表成功',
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

module.exports = router;