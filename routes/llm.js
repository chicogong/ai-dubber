const express = require('express');
const router = express.Router();
const ttsEngineManager = require('../controllers/ttsEngineManager');
const llmStreamController = require('../controllers/llmStreamController');

router.get('/templates', (req, res) => {
  try {
    const templates = ttsEngineManager.getLLMTemplates();
    res.status(200).json({
      code: 200,
      msg: '获取LLM模板成功',
      data: templates
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.post('/process', async (req, res) => {
  try {
    const { text, type, options = {} } = req.body;

    if (!text || !type) {
      return res.status(200).json({
        code: 400,
        msg: '缺少必需字段：text, type',
        data: null
      });
    }

    const result = await ttsEngineManager.processText(text, type, options);
    res.status(200).json({
      code: 200,
      msg: 'LLM处理成功',
      data: result
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

// 流式LLM处理 - 使用模拟流式效果
router.post('/process/stream', async (req, res) => {
  try {
    const { text, type, options = {} } = req.body;

    if (!text || !type) {
      return res.status(200).json({
        code: 400,
        msg: '缺少必需字段：text, type',
        data: null
      });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // 发送开始信号
    res.write('data: {"type":"start","message":"正在处理文本..."}\n\n');

    try {
      // 先获取完整结果
      const result = await ttsEngineManager.processText(text, type, options);

      if (result.success) {
        const processedText = result.processed_text;

        // 模拟流式显示效果
        let currentText = '';
        const chars = processedText.split('');
        let i = 0;

        const streamInterval = setInterval(() => {
          if (i < chars.length) {
            // 每次添加1-3个字符，模拟自然打字效果
            const chunkSize = Math.min(Math.random() > 0.7 ? 3 : 1, chars.length - i);
            for (let j = 0; j < chunkSize && i < chars.length; j++) {
              currentText += chars[i];
              i++;
            }

            // 发送当前内容
            res.write(`data: ${JSON.stringify({
              type: 'delta',
              content: currentText.slice(-chunkSize),
              fullText: currentText
            })}\n\n`);
          } else {
            clearInterval(streamInterval);

            // 发送完成信号
            res.write(`data: ${JSON.stringify({
              type: 'complete',
              data: result
            })}\n\n`);

            res.write('data: [DONE]\n\n');
            res.end();
          }
        }, 50); // 50ms间隔，创造流式效果

      } else {
        res.write(`data: ${JSON.stringify({
          type: 'error',
          error: 'LLM处理失败'
        })}\n\n`);
        res.end();
      }

    } catch (error) {
      res.write(`data: ${JSON.stringify({
        type: 'error',
        error: error.message
      })}\n\n`);
      res.end();
    }
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.post('/generate', async (req, res) => {
  try {
    const { prompt, options = {} } = req.body;

    if (!prompt) {
      return res.status(200).json({
        code: 400,
        msg: '缺少必需字段：prompt',
        data: null
      });
    }

    const result = await ttsEngineManager.generateContent(prompt, options);
    res.status(200).json({
      code: 200,
      msg: 'LLM生成成功',
      data: result
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

router.post('/batch', async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items)) {
      return res.status(200).json({
        code: 400,
        msg: '缺少必需字段：items（数组）',
        data: null
      });
    }

    const progressCallback = (progress) => {
      // 可以通过WebSocket发送进度更新
      console.log(`LLM batch progress: ${Math.round(progress * 100)}%`);
    };

    const results = await ttsEngineManager.batchProcessText(items, progressCallback);
    res.status(200).json({
      code: 200,
      msg: 'LLM批量处理成功',
      data: results
    });
  } catch (error) {
    res.status(200).json({
      code: 500,
      msg: error.message,
      data: null
    });
  }
});

// 流式传输路由
router.post('/stream/generate', async (req, res) => {
  const { prompt, options = {} } = req.body;

  if (!prompt) {
    return res.status(200).json({
      code: 400,
      msg: '缺少必需字段：prompt',
      data: null
    });
  }

  await llmStreamController.streamGenerate(prompt, res, options);
});

router.post('/stream/process', async (req, res) => {
  const { text, type, options = {} } = req.body;

  if (!text || !type) {
    return res.status(200).json({
      code: 400,
      msg: '缺少必需字段：text, type',
      data: null
    });
  }

  await llmStreamController.streamProcess(text, type, res, options);
});

module.exports = router;