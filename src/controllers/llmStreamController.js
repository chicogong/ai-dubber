const axios = require('axios');
const llmController = require('./llmController');

const LLM_BASE_URL = process.env.LLM_BASE_API_URL;
const LLM_API_KEY = process.env.LLM_API_KEY;
const LLM_MODEL = process.env.LLM_MODEL || 'deepseek-v3.1';

class LLMStreamController {
  /**
   * 真实的SSE流式传输
   */
  async streamGenerate(prompt, res, options = {}) {
    try {
      // 设置SSE响应头
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });

      const response = await axios.post(
        `${LLM_BASE_URL}/v1/chat/completions`,
        {
          model: LLM_MODEL,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: options.temperature || 0.8,
          max_tokens: options.maxTokens || 1500,
          stream: true  // 启用流式传输
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${LLM_API_KEY}`
          },
          responseType: 'stream',
          timeout: 120000
        }
      );

      let fullContent = '';

      response.data.on('data', (chunk) => {
        const lines = chunk.toString().split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.substring(6).trim();

            if (jsonStr === '[DONE]') {
              // 发送完成信号
              res.write(`data: {"type":"done","content":"${fullContent}"}\n\n`);
              res.end();
              return;
            }

            try {
              const data = JSON.parse(jsonStr);

              if (data.choices?.[0]?.delta?.content) {
                const content = data.choices[0].delta.content;
                fullContent += content;

                // 发送增量内容
                res.write(`data: {"type":"delta","content":"${content.replace(/"/g, '\\"').replace(/\n/g, '\\n')}"}\n\n`);
              }
            } catch (parseError) {
              // 忽略解析错误
              console.warn('Parse error:', parseError.message);
            }
          }
        }
      });

      response.data.on('error', (error) => {
        console.error('Stream error:', error);
        res.write(`data: {"type":"error","message":"${error.message}"}\n\n`);
        res.end();
      });

      response.data.on('end', () => {
        if (!res.writableEnded) {
          res.write(`data: {"type":"done","content":"${fullContent}"}\n\n`);
          res.end();
        }
      });

    } catch (error) {
      console.error('LLM Stream Error:', error.message);

      if (!res.writableEnded) {
        res.write(`data: {"type":"error","message":"${error.message}"}\n\n`);
        res.end();
      }
    }
  }

  /**
   * 流式处理文本 - 使用共享模板
   */
  async streamProcess(text, type, res, options = {}) {
    const templates = llmController.templates;
    const template = templates[type];

    if (!template) {
      res.write(`data: {"type":"error","message":"Unsupported processing type: ${type}"}\n\n`);
      res.end();
      return;
    }

    const fullPrompt = template.prompt.replace('{text}', text);
    await this.streamGenerate(fullPrompt, res, options);
  }
}

module.exports = new LLMStreamController();