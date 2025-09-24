const express = require('express');
const router = express.Router();
const ttsEngineManager = require('../controllers/ttsEngineManager');

router.get('/', (req, res) => {
  try {
    const engines = ttsEngineManager.getEngines();
    res.status(200).json({
      code: 200,
      msg: '获取引擎列表成功',
      data: engines
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.get('/status', async (req, res) => {
  try {
    const status = await ttsEngineManager.healthCheck();
    res.status(200).json({
      code: 200,
      msg: '获取引擎状态成功',
      data: status
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.get('/stats', (req, res) => {
  try {
    const stats = ttsEngineManager.getEngineStats();
    res.status(200).json({
      code: 200,
      msg: '获取引擎统计成功',
      data: stats
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.get('/health/:engine?', async (req, res) => {
  try {
    const { engine } = req.params;
    const health = await ttsEngineManager.healthCheck(engine);
    res.status(200).json({
      code: 200,
      msg: '引擎健康检查成功',
      data: health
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