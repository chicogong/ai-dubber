const axios = require('axios');

const LLM_BASE_URL = process.env.LLM_BASE_API_URL;
const LLM_API_KEY = process.env.LLM_API_KEY;
const LLM_MODEL = process.env.LLM_MODEL;

class LLMController {
  constructor() {
    this.templates = {
      expand: {
        name: '扩写',
        description: '将简短文本扩展为详细内容',
        prompt: '请将以下文本进行扩写，保持原意的基础上增加细节描述、情感表达和生动性，使内容更加丰富饱满：\n\n{text}\n\n扩写后的内容：'
      },
      rewrite: {
        name: '改写',
        description: '改变文本表达方式，保持核心意思',
        prompt: '请将以下文本进行改写，保持核心意思不变，但改变表达方式、句式结构和用词，使其更加流畅自然：\n\n{text}\n\n改写后的内容：'
      },
      polish: {
        name: '润色',
        description: '优化文本质量和表达效果',
        prompt: '请对以下文本进行润色，优化语言表达、修正语法错误、提升文采和可读性：\n\n{text}\n\n润色后的内容：'
      },
      summarize: {
        name: '摘要',
        description: '提取文本核心要点',
        prompt: '请为以下文本生成简洁的摘要，提取核心要点和关键信息：\n\n{text}\n\n摘要：'
      },
      translate: {
        name: '翻译',
        description: '翻译为指定语言',
        prompt: '请将以下文本翻译为{target_lang}，保持原意和语调：\n\n{text}\n\n翻译结果：'
      },
      dialogue: {
        name: '对话生成',
        description: '生成对话形式的内容',
        prompt: '请将以下内容改写为生动的对话形式，包含多个角色的交流：\n\n{text}\n\n对话内容：'
      },
      news: {
        name: '新闻播报',
        description: '转换为新闻播报风格',
        prompt: '请将以下内容改写为专业的新闻播报稿，使用客观、准确、简洁的语言风格：\n\n{text}\n\n新闻播报稿：'
      },
      story: {
        name: '故事化',
        description: '转换为故事叙述风格',
        prompt: '请将以下内容改写为引人入胜的故事形式，增加情节、人物和场景描述：\n\n{text}\n\n故事内容：'
      }
    };
  }

  async processText(text, type, options = {}) {
    const template = this.templates[type];
    if (!template) {
      throw new Error(`Unsupported processing type: ${type}`);
    }

    let prompt = template.prompt.replace('{text}', text);

    // 处理翻译的目标语言
    if (type === 'translate' && options.target_lang) {
      prompt = prompt.replace('{target_lang}', options.target_lang);
    }

    try {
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
          temperature: options.temperature || 0.7,
          max_tokens: options.max_tokens || 2000,
          top_p: options.top_p || 0.9
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${LLM_API_KEY}`
          },
          timeout: 120000
        }
      );

      if (response.data && response.data.choices && response.data.choices[0]) {
        const result = response.data.choices[0].message.content.trim();

        return {
          success: true,
          original_text: text,
          processed_text: result,
          processing_type: type,
          processing_name: template.name,
          tokens_used: response.data.usage?.total_tokens || 0,
          model: LLM_MODEL
        };
      }

      throw new Error('No valid response from LLM API');

    } catch (error) {
      console.error('LLM Processing Error:', error.response?.data || error.message);
      throw new Error(`LLM processing failed: ${error.message}`);
    }
  }

  async batchProcessText(items, progressCallback) {
    const results = [];

    for (let i = 0; i < items.length; i++) {
      const { text, type, options } = items[i];

      try {
        const result = await this.processText(text, type, options);
        results.push({
          index: i,
          ...result
        });

        if (progressCallback) {
          progressCallback((i + 1) / items.length);
        }
      } catch (error) {
        results.push({
          index: i,
          success: false,
          error: error.message,
          original_text: text,
          processing_type: type
        });
      }

      // 控制请求频率
      await this.delay(500);
    }

    return results;
  }

  async generateContent(prompt, options = {}) {
    try {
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
          max_tokens: options.max_tokens || 1500,
          top_p: options.top_p || 0.9
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${LLM_API_KEY}`
          },
          timeout: 120000
        }
      );

      if (response.data && response.data.choices && response.data.choices[0]) {
        return {
          success: true,
          content: response.data.choices[0].message.content.trim(),
          tokens_used: response.data.usage?.total_tokens || 0,
          model: LLM_MODEL
        };
      }

      throw new Error('No valid response from LLM API');

    } catch (error) {
      console.error('LLM Generation Error:', error.response?.data || error.message);
      throw new Error(`Content generation failed: ${error.message}`);
    }
  }

  getTemplates() {
    return Object.keys(this.templates).map(key => ({
      type: key,
      name: this.templates[key].name,
      description: this.templates[key].description
    }));
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new LLMController();