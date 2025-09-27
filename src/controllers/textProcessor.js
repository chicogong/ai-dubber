/**
 * 文本预处理器
 * 由于MiniMax不支持SSML，我们通过文本处理实现类似功能
 */

class TextProcessor {
  constructor() {
    // 停顿标记映射
    this.pauseMarkers = {
      '{p1}': '，',     // 短停顿
      '{p2}': '。',     // 中停顿
      '{p3}': '。\n',   // 长停顿
      '{break}': '，',  // 通用停顿
    };
  }

  /**
   * 处理文本，添加智能优化
   */
  process(text, options = {}) {
    const {
      autoPause = true,
      processNumbers = true,
      processDates = true,
      emphasisMarker = true
    } = options;

    // 处理自定义停顿标记
    text = this.processPauseMarkers(text);

    // 自动添加停顿
    if (autoPause) {
      text = this.addAutoPauses(text);
    }

    // 处理数字读法
    if (processNumbers) {
      text = this.processNumbers(text);
    }

    // 处理日期格式
    if (processDates) {
      text = this.processDates(text);
    }

    // 处理强调标记
    if (emphasisMarker) {
      text = this.processEmphasis(text);
    }

    // 清理多余空格和换行
    text = this.cleanupText(text);

    return text;
  }

  /**
   * 处理停顿标记
   */
  processPauseMarkers(text) {
    Object.keys(this.pauseMarkers).forEach(marker => {
      const replacement = this.pauseMarkers[marker];
      text = text.replace(new RegExp(marker.replace(/[{}]/g, '\\$&'), 'g'), replacement);
    });
    return text;
  }

  /**
   * 自动为长句添加停顿
   */
  addAutoPauses(text) {
    // 在超过20个字的句子中间添加逗号
    const sentences = text.split(/[。！？]/);

    return sentences.map(sentence => {
      if (sentence.length > 20 && !sentence.includes('，')) {
        // 在句子中间位置添加逗号
        const midPoint = Math.floor(sentence.length / 2);
        const spaceIndex = sentence.lastIndexOf(' ', midPoint);

        if (spaceIndex > 0) {
          return sentence.substring(0, spaceIndex) + '，' +
                 sentence.substring(spaceIndex + 1);
        }
      }
      return sentence;
    }).join('。');
  }

  /**
   * 处理数字，使其更自然
   */
  processNumbers(text) {
    // 处理年份
    text = text.replace(/(\d{4})年/g, (_, year) => {
      return this.numberToChineseYear(year) + '年';
    });

    // 处理百分比
    text = text.replace(/(\d+(?:\.\d+)?)%/g, '百分之$1');

    // 处理金额
    text = text.replace(/￥(\d+(?:\.\d{2})?)/g, (_, amount) => {
      return this.numberToChinese(amount) + '元';
    });

    // 处理电话号码（添加停顿）
    text = text.replace(/1[3-9]\d{9}/g, (phone) => {
      return phone.slice(0, 3) + '，' +
             phone.slice(3, 7) + '，' +
             phone.slice(7);
    });

    return text;
  }

  /**
   * 处理日期格式
   */
  processDates(text) {
    // YYYY-MM-DD 格式
    text = text.replace(/(\d{4})-(\d{1,2})-(\d{1,2})/g,
      (_, year, month, day) => {
        return `${year}年${parseInt(month)}月${parseInt(day)}日`;
      });

    // MM/DD/YYYY 格式
    text = text.replace(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g,
      (_, month, day, year) => {
        return `${year}年${parseInt(month)}月${parseInt(day)}日`;
      });

    return text;
  }

  /**
   * 处理强调标记
   */
  processEmphasis(text) {
    // 将 **文字** 转换为重读标记
    text = text.replace(/\*\*([^*]+)\*\*/g, (_, content) => {
      // MiniMax会自动处理感叹号后的内容为重音
      return `${content}！`;
    });

    // 将 _文字_ 转换为轻柔语气
    text = text.replace(/_([^_]+)_/g, (_, content) => {
      return `${content}~`;
    });

    return text;
  }

  /**
   * 清理文本
   */
  cleanupText(text) {
    // 移除多余空格
    text = text.replace(/\s+/g, ' ');

    // 移除多余换行
    text = text.replace(/\n{3,}/g, '\n\n');

    // 修正标点符号
    text = text.replace(/([。！？])([。！？])+/g, '$1');
    text = text.replace(/，{2,}/g, '，');

    // 移除首尾空白
    text = text.trim();

    return text;
  }

  /**
   * 数字转中文（年份）
   */
  numberToChineseYear(num) {
    const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    return num.toString().split('').map(d => digits[parseInt(d)]).join('');
  }

  /**
   * 数字转中文（金额）- 简化版
   */
  numberToChinese(num) {
    // 简单实现，直接返回数字
    const intPart = Math.floor(parseFloat(num));
    if (intPart === 0) return '零';
    return intPart.toString();
  }

  /**
   * 分段处理长文本
   */
  segmentText(text, maxLength = 500) {
    const sentences = text.match(/[^。！？]+[。！？]/g) || [text];
    const segments = [];
    let current = '';

    for (const sentence of sentences) {
      if (current.length + sentence.length > maxLength) {
        if (current) {
          segments.push(current.trim());
        }
        current = sentence;
      } else {
        current += sentence;
      }
    }

    if (current) {
      segments.push(current.trim());
    }

    return segments;
  }

  /**
   * 添加停顿标记的便捷方法
   */
  addPause(text, position, level = 1) {
    const pauseChar = level === 3 ? '。\n' : level === 2 ? '。' : '，';
    return text.slice(0, position) + pauseChar + text.slice(position);
  }

  /**
   * 预估朗读时长（秒）
   */
  estimateDuration(text) {
    // 中文平均语速：每分钟200-250字
    const avgSpeed = 220 / 60; // 每秒字数
    const charCount = text.replace(/[^\u4e00-\u9fa5]/g, '').length;

    // 计算基础时长
    let duration = charCount / avgSpeed;

    // 添加标点停顿时间
    const longPauses = (text.match(/[。！？]/g) || []).length;
    const shortPauses = (text.match(/[，；：]/g) || []).length;

    duration += longPauses * 0.5; // 长停顿0.5秒
    duration += shortPauses * 0.2; // 短停顿0.2秒

    return Math.round(duration * 10) / 10;
  }
}

module.exports = new TextProcessor();