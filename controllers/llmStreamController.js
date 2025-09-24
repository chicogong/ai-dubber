const axios = require('axios');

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
   * 流式处理文本
   */
  async streamProcess(text, type, res, options = {}) {
    const templates = {
      expand: '请将以下文本扩展为更详细、更丰富的内容，保持原意的同时增加细节描述：\n\n',
      rewrite: '请用不同的方式重新表达以下文本，保持核心意思不变：\n\n',
      polish: '请润色以下文本，使其更加流畅、优美和专业：\n\n',
      simplify: '请简化以下文本，使其更容易理解，去除冗余内容：\n\n',
      formal: '请将以下文本改写为正式的书面语：\n\n',
      casual: '请将以下文本改写为轻松的口语化表达：\n\n',
      emotion: '请为以下文本增加情感色彩，使其更有感染力：\n\n',
      summary: '请总结以下文本的核心要点：\n\n'
    };

    const promptTemplate = templates[type] || templates.expand;
    const fullPrompt = promptTemplate + text;

    await this.streamGenerate(fullPrompt, res, options);
  }
}

module.exports = new LLMStreamController();