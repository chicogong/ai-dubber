const { pinyin, customPinyin } = require('pinyin-pro');

/**
 * 高级声音编辑器
 * 基于竞品分析实现的核心功能
 */
class VoiceEditor {
  constructor() {
    // 多音字词典
    this.polyphonicDict = {
      '长': {
        contexts: {
          '长大': 'zhǎng',
          '长高': 'zhǎng',
          '长度': 'cháng',
          '长江': 'cháng',
          '很长': 'cháng',
          '长期': 'cháng'
        }
      },
      '重': {
        contexts: {
          '重要': 'zhòng',
          '重量': 'zhòng',
          '重新': 'chóng',
          '重复': 'chóng'
        }
      },
      '行': {
        contexts: {
          '银行': 'háng',
          '行业': 'háng',
          '行走': 'xíng',
          '行动': 'xíng',
          '可行': 'xíng'
        }
      },
      '还': {
        contexts: {
          '还有': 'hái',
          '还是': 'hái',
          '归还': 'huán',
          '还给': 'huán'
        }
      }
    };

    // 语速标记
    this.speedMarkers = {
      '<fast>': 1.3,
      '</fast>': 1.0,
      '<slow>': 0.7,
      '</slow>': 1.0,
      '<normal>': 1.0
    };

    // 情感标记
    this.emotionMarkers = {
      '<happy>': 'happy',
      '<sad>': 'sad',
      '<angry>': 'angry',
      '<neutral>': 'neutral',
      '<surprised>': 'surprised'
    };
  }

  /**
   * 处理多音字
   */
  processPolyphonic(text) {
    let result = text;

    // 检测并标记多音字
    for (const [char, data] of Object.entries(this.polyphonicDict)) {
      for (const [context, correctPinyin] of Object.entries(data.contexts)) {
        if (text.includes(context)) {
          // 标记正确的拼音
          result = result.replace(context, `${context}[${correctPinyin}]`);
        }
      }
    }

    return result;
  }

  /**
   * 获取文本的拼音标注
   */
  getPinyinAnnotation(text) {
    try {
      const pinyinResult = pinyin(text, {
        toneType: 'symbol',
        type: 'array'
      });

      return {
        original: text,
        pinyin: pinyinResult,
        annotated: text.split('').map((char, i) => ({
          char: char,
          pinyin: pinyinResult[i] || ''
        }))
      };
    } catch (error) {
      console.error('Pinyin annotation error:', error);
      return null;
    }
  }

  /**
   * 修正特定字符的拼音
   */
  correctPinyin(text, corrections) {
    // corrections format: [{char: '长', index: 0, pinyin: 'zhǎng'}]
    let result = text;

    corrections.forEach(correction => {
      const regex = new RegExp(`${correction.char}\\[\\w+\\]`, 'g');
      result = result.replace(regex, `${correction.char}[${correction.pinyin}]`);
    });

    return result;
  }

  /**
   * 处理局部语速调整
   */
  processLocalSpeed(text, segments) {
    // segments: [{start: 10, end: 20, speed: 1.2}]
    let chars = text.split('');
    let result = '';
    let currentSpeed = 1.0;

    chars.forEach((char, index) => {
      const segment = segments.find(s => index >= s.start && index <= s.end);
      if (segment && segment.speed !== currentSpeed) {
        result += `<speed:${segment.speed}>${char}`;
        currentSpeed = segment.speed;
      } else if (!segment && currentSpeed !== 1.0) {
        result += `<speed:1.0>${char}`;
        currentSpeed = 1.0;
      } else {
        result += char;
      }
    });

    return result;
  }

  /**
   * 处理停顿和重音
   */
  processPauseAndEmphasis(text, markers) {
    // markers: [{type: 'pause', position: 10, duration: 500}, {type: 'emphasis', start: 5, end: 8}]
    let result = text;

    // 按位置排序
    markers.sort((a, b) => (a.position || a.start) - (b.position || b.start));

    let offset = 0;
    markers.forEach(marker => {
      if (marker.type === 'pause') {
        const pauseMarker = `{p${Math.ceil(marker.duration / 200)}}`;
        const position = marker.position + offset;
        result = result.slice(0, position) + pauseMarker + result.slice(position);
        offset += pauseMarker.length;
      } else if (marker.type === 'emphasis') {
        const start = marker.start + offset;
        const end = marker.end + offset;
        result = result.slice(0, start) + '**' + result.slice(start, end) + '**' + result.slice(end);
        offset += 4; // Added ** before and after
      }
    });

    return result;
  }

  /**
   * 多角色对话处理
   */
  processMultiSpeaker(dialogues) {
    // dialogues: [{speaker: 'male-qn-qingse', text: '你好', emotion: 'happy'}, ...]
    const segments = [];

    dialogues.forEach((dialogue, index) => {
      segments.push({
        id: `segment_${index}`,
        speaker: dialogue.speaker,
        text: dialogue.text,
        emotion: dialogue.emotion || 'neutral',
        pause_after: dialogue.pause_after || 500
      });
    });

    return segments;
  }

  /**
   * 智能分句
   */
  smartSegmentation(text, options = {}) {
    const {
      maxLength = 100,
      preserveParagraphs = true,
      splitOnPunctuation = true
    } = options;

    let segments = [];

    if (preserveParagraphs) {
      const paragraphs = text.split(/\n\n+/);
      paragraphs.forEach(para => {
        if (splitOnPunctuation) {
          const sentences = para.match(/[^。！？；]+[。！？；]?/g) || [para];
          sentences.forEach(sentence => {
            if (sentence.length > maxLength) {
              // 按逗号再分
              const clauses = sentence.match(/[^，]+[，]?/g) || [sentence];
              segments.push(...clauses.filter(c => c.trim()));
            } else {
              segments.push(sentence);
            }
          });
        } else {
          segments.push(para);
        }
      });
    } else {
      segments = [text];
    }

    return segments.filter(s => s.trim()).map(s => s.trim());
  }

  /**
   * 文本标记解析
   */
  parseTextMarkers(text) {
    const markers = {
      pauses: [],
      emphasis: [],
      speed: [],
      emotion: []
    };

    // 解析停顿标记 {p1} {p2} {p3}
    const pauseRegex = /\{p(\d)\}/g;
    let match;
    while ((match = pauseRegex.exec(text)) !== null) {
      markers.pauses.push({
        position: match.index,
        level: parseInt(match[1]),
        marker: match[0]
      });
    }

    // 解析强调标记 **text**
    const emphasisRegex = /\*\*([^*]+)\*\*/g;
    while ((match = emphasisRegex.exec(text)) !== null) {
      markers.emphasis.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[1]
      });
    }

    // 解析速度标记 <fast>text</fast>
    const speedRegex = /<(fast|slow|normal)>([^<]*)<\/(fast|slow|normal)>/g;
    while ((match = speedRegex.exec(text)) !== null) {
      markers.speed.push({
        start: match.index,
        end: match.index + match[0].length,
        type: match[1],
        text: match[2]
      });
    }

    return markers;
  }

  /**
   * 生成SSML替代标记
   */
  generateSSMLAlternative(text, options = {}) {
    let result = text;

    // 处理多音字
    if (options.polyphonic) {
      result = this.processPolyphonic(result);
    }

    // 处理停顿
    if (options.pauses) {
      options.pauses.forEach(pause => {
        const marker = `{p${pause.level || 1}}`;
        result = result.slice(0, pause.position) + marker + result.slice(pause.position);
      });
    }

    // 处理强调
    if (options.emphasis) {
      options.emphasis.forEach(emp => {
        const emphasized = result.slice(emp.start, emp.end);
        result = result.slice(0, emp.start) + `**${emphasized}**` + result.slice(emp.end);
      });
    }

    return result;
  }

  /**
   * 预估音频时长（考虑标记影响）
   */
  estimateDurationWithMarkers(text, baseSpeed = 220) {
    const markers = this.parseTextMarkers(text);

    // 清理标记后的文本长度
    let cleanText = text;
    markers.pauses.forEach(p => {
      cleanText = cleanText.replace(p.marker, '');
    });
    cleanText = cleanText.replace(/\*\*/g, '');

    const charCount = cleanText.replace(/[^\u4e00-\u9fa5]/g, '').length;
    let duration = charCount / (baseSpeed / 60);

    // 加上停顿时间
    markers.pauses.forEach(pause => {
      duration += pause.level * 0.3; // 每级停顿0.3秒
    });

    // 强调会稍微延长
    duration += markers.emphasis.length * 0.1;

    return Math.round(duration * 10) / 10;
  }
}

module.exports = new VoiceEditor();