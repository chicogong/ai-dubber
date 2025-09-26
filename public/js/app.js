const { createApp } = Vue;

createApp({
  data() {
    return {
      // 界面状态
      mode: 'text', // text, script, batch
      showHelp: false,

      // 项目管理
      projects: [
        { id: 1, name: '新闻播报项目', updated: new Date() },
        { id: 2, name: '广告配音', updated: new Date(Date.now() - 86400000) }
      ],
      currentProject: null,

      // 文本和内容
      text: '',
      charCount: 0,
      scriptContent: '',

      // 批量处理
      batchItems: [
        { text: '', voice: '' }
      ],
      batchProcessing: false,
      batchProgress: 0,

      // 音色和参数
      selectedVoice: 'male-qn-qingse',
      voices: [],
      speed: 1.0,
      pitch: 1.0,
      volume: 1.0,

      // MiniMax功能
      selectedEmotion: 'neutral',
      emotions: [],
      selectedModel: 'speech-01-turbo',
      models: [],
      selectedEngine: 'minimax',

      // LLM功能
      llmTemplates: [],
      selectedLLMTemplate: '',
      llmProcessing: false,

      // 音频管理
      currentAudio: null,
      projectAudios: [],
      generating: false,

      // 通知系统
      notification: {
        show: false,
        message: '',
        type: 'success'
      }
    };
  },

  computed: {
    canGenerate() {
      if (this.mode === 'text') {
        return this.text.trim() && this.selectedVoice;
      } else if (this.mode === 'batch') {
        return this.batchItems.some(item => item.text.trim() && item.voice);
      }
      return false;
    },

    canPreview() {
      return this.text.trim() && this.selectedVoice;
    },

    canProcessBatch() {
      return this.batchItems.some(item => item.text.trim() && item.voice);
    }
  },

  mounted() {
    this.initializeApp();
  },

  methods: {
    // API响应统一处理函数
    handleApiResponse(response) {
      return {
        success: response.data.code === 200,
        data: response.data.data,
        msg: response.data.msg
      };
    },

    async initializeApp() {
      await this.loadVoices();
      await this.loadLLMTemplates();
      await this.loadProjectAudios();
      this.loadUserPreferences();
      this.selectProject(this.projects[0]);
    },

    // 项目管理
    selectProject(project) {
      this.currentProject = project;
      this.loadProjectAudios();
    },

    createNewProject() {
      const name = prompt('请输入项目名称：');
      if (name) {
        const newProject = {
          id: Date.now(),
          name: name,
          updated: new Date()
        };
        this.projects.unshift(newProject);
        this.selectProject(newProject);
        this.showNotification('项目创建成功', 'success');
      }
    },

    exportProject() {
      if (!this.currentProject) {
        this.showNotification('请先选择一个项目', 'error');
        return;
      }

      // 这里可以实现项目导出逻辑
      this.showNotification('项目导出功能开发中...', 'error');
    },

    // 模式切换
    setMode(mode) {
      this.mode = mode;
      if (mode === 'batch' && this.batchItems.length === 0) {
        this.addBatchItem();
      }
    },

    // 音色管理
    async loadVoices() {
      try {
        const response = await axios.get('/api/tts/voices');
        const result = this.handleApiResponse(response);
        if (result.success) {
          this.voices = result.data;
          if (this.voices.length > 0 && !this.selectedVoice) {
            this.selectedVoice = this.voices[0].id;
          }
          await this.loadMinimaxFeatures();
        } else {
          throw new Error(result.msg || '加载音色库失败');
        }
      } catch (error) {
        this.showNotification('加载音色库失败: ' + error.message, 'error');
      }
    },

    async loadLLMTemplates() {
      try {
        const response = await axios.get('/api/llm/templates');
        const result = this.handleApiResponse(response);
        if (result.success) {
          this.llmTemplates = result.data;
        } else {
          this.llmTemplates = [];
          console.warn('加载LLM模板失败:', result.msg);
        }
      } catch (error) {
        console.warn('加载LLM模板失败:', error);
        this.llmTemplates = [];
      }
    },

    selectVoice(voiceId) {
      this.selectedVoice = voiceId;
      this.saveUserPreferences();
    },

    async loadMinimaxFeatures() {
      try {
        // 加载情感列表
        const emotionsResponse = await axios.get('/api/minimax/emotions');
        const emotionsResult = this.handleApiResponse(emotionsResponse);
        if (emotionsResult.success) {
          this.emotions = emotionsResult.data;
        } else {
          this.emotions = [];
        }

        // 加载模型列表
        const modelsResponse = await axios.get('/api/minimax/models');
        const modelsResult = this.handleApiResponse(modelsResponse);
        if (modelsResult.success) {
          this.models = modelsResult.data;
        } else {
          this.models = [];
        }

        // 默认选择第一个情感和模型
        if (this.emotions.length > 0) {
          this.selectedEmotion = this.emotions[0].id;
        }
        if (this.models.length > 0) {
          this.selectedModel = this.models[0].id;
        }
      } catch (error) {
        console.warn('加载MiniMax特性失败:', error);
      }
    },

    async processWithLLM() {
      if (!this.selectedLLMTemplate || !this.text) {
        this.showNotification('请输入文本并选择处理方式', 'error');
        return;
      }

      this.llmProcessing = true;
      this.showNotification('AI正在处理文本...', 'info');

      // 保存原始文本
      const originalText = this.text;

      try {
        const response = await fetch('/api/llm/process/stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: originalText,
            type: this.selectedLLMTemplate
          })
        });

        if (!response.ok) {
          throw new Error('Stream request failed');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        // 清空文本框准备显示流式内容
        this.text = '';

        let buffer = '';
        let isComplete = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (data === '[DONE]') {
                isComplete = true;
                break;
              }
              if (data === '') continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.type === 'start') {
                  this.showNotification(parsed.message, 'info');
                } else if (parsed.type === 'delta') {
                  // 实时显示流式内容
                  this.text = parsed.fullText;
                  this.updateCharCount();
                  // 强制DOM更新并自动滚动
                  this.$nextTick(() => {
                    const textarea = document.querySelector('.main-editor');
                    if (textarea) {
                      textarea.scrollTop = textarea.scrollHeight;
                    }
                  });
                } else if (parsed.type === 'complete') {
                  this.text = parsed.data.processed_text;
                  this.updateCharCount();
                  this.showNotification('AI文本处理完成', 'success');
                  isComplete = true;
                } else if (parsed.type === 'error') {
                  this.text = originalText; // 恢复原始文本
                  this.showNotification('处理失败: ' + parsed.error, 'error');
                  isComplete = true;
                }
              } catch (e) {
                console.warn('Failed to parse SSE data:', data, e);
              }
            }
          }

          if (isComplete) break;
        }
      } catch (error) {
        this.text = originalText; // 恢复原始文本
        this.showNotification('AI处理失败: ' + error.message, 'error');
      } finally {
        this.llmProcessing = false;
      }
    },

    async previewVoice(voiceId) {
      const sampleText = "你好，这是音色预览效果。";
      try {
        const response = await axios.post('/api/tts/generate', {
          text: sampleText,
          voiceId: voiceId,
          options: {
            speed: this.speed,
            pitch: this.pitch,
            volume: this.volume,
            emotion: this.selectedEmotion
          }
        });

        if (response.data.code === 200 && response.data.data) {
          const audioData = response.data.data;
          // 支持base64音频数据
          if (audioData.audio) {
            const audioBlob = new Blob(
              [Uint8Array.from(atob(audioData.audio), c => c.charCodeAt(0))],
              { type: audioData.mimeType || 'audio/mpeg' }
            );
            const audioUrl = URL.createObjectURL(audioBlob);
            const audio = new Audio(audioUrl);
            audio.play();
            audio.onended = () => URL.revokeObjectURL(audioUrl);
          }
        }
      } catch (error) {
        this.showNotification('音色预览失败', 'error');
      }
    },


    // 文本处理
    updateCharCount() {
      this.charCount = this.text.length;
    },

    clearText() {
      this.text = '';
      this.charCount = 0;
    },

    async pasteText() {
      try {
        const clipboardText = await navigator.clipboard.readText();
        this.text = clipboardText;
        this.updateCharCount();
        this.showNotification('文本已粘贴', 'success');
      } catch (error) {
        this.showNotification('无法访问剪贴板', 'error');
      }
    },

    importFile() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.txt,.docx,.srt';
      input.onchange = (e) => this.handleFileSelect(e);
      input.click();
    },

    // 文件处理
    handleDrop(event) {
      event.preventDefault();
      const files = event.dataTransfer.files;
      if (files.length > 0) {
        this.processFile(files[0]);
      }
    },

    handleFileSelect(event) {
      const file = event.target.files[0];
      if (file) {
        this.processFile(file);
      }
    },

    processFile(file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.scriptContent = e.target.result;
        this.showNotification('文件导入成功', 'success');
      };
      reader.onerror = () => {
        this.showNotification('文件读取失败', 'error');
      };
      reader.readAsText(file, 'UTF-8');
    },

    useScriptContent() {
      this.text = this.scriptContent;
      this.updateCharCount();
      this.setMode('text');
      this.showNotification('脚本内容已应用', 'success');
    },

    // 批量处理
    addBatchItem() {
      if (this.batchItems.length >= 10) {
        this.showNotification('最多支持10个批量项目', 'error');
        return;
      }
      this.batchItems.push({ text: '', voice: this.selectedVoice });
    },

    removeBatchItem(index) {
      if (this.batchItems.length > 1) {
        this.batchItems.splice(index, 1);
      }
    },

    async previewBatchItem(index) {
      const item = this.batchItems[index];
      if (!item.text.trim() || !item.voice) {
        this.showNotification('请填写文本和选择音色', 'error');
        return;
      }

      try {
        const response = await axios.post('/api/tts/generate', {
          text: item.text,
          voiceId: item.voice,
          speed: this.speed,
          pitch: this.pitch,
          volume: this.volume
        });

        const result = this.handleApiResponse(response);
        if (result.success && result.data) {
          // 支持base64音频数据
          if (result.data.audio) {
            const audioBlob = new Blob(
              [Uint8Array.from(atob(result.data.audio), c => c.charCodeAt(0))],
              { type: result.data.mimeType || 'audio/mpeg' }
            );
            const audioUrl = URL.createObjectURL(audioBlob);
            const audio = new Audio(audioUrl);
            audio.play();
            audio.onended = () => URL.revokeObjectURL(audioUrl);
          }
        } else {
          throw new Error(result.msg || '预览失败');
        }
      } catch (error) {
        const errorMsg = error.response?.data?.msg || error.message;
        this.showNotification('预览失败：' + errorMsg, 'error');
      }
    },

    async processBatch() {
      const validItems = this.batchItems.filter(item => item.text.trim() && item.voice);

      if (validItems.length === 0) {
        this.showNotification('没有有效的批量项目', 'error');
        return;
      }

      this.batchProcessing = true;
      this.batchProgress = 0;

      const items = validItems.map(item => ({
        text: item.text,
        voiceId: item.voice,
        engine: this.selectedEngine,
        options: {
          speed: this.speed,
          pitch: this.pitch,
          volume: this.volume,
          emotion: this.selectedEmotion
        }
      }));

      try {
        const response = await axios.post('/api/tts/batch', { items });

        const result = this.handleApiResponse(response);
        if (result.success) {
          const data = result.data;
          this.showNotification(
            `批量处理完成！成功：${data.successful}，失败：${data.failed}`,
            data.failed > 0 ? 'error' : 'success'
          );
          // 批量结果中的音频也需要处理base64
          if (data.results) {
            data.results.forEach(item => {
              if (item.audio && item.success) {
                const audioBlob = new Blob(
                  [Uint8Array.from(atob(item.audio), c => c.charCodeAt(0))],
                  { type: item.mimeType || 'audio/mpeg' }
                );
                item.audioUrl = URL.createObjectURL(audioBlob);
              }
            });
          }
        }
      } catch (error) {
        this.showNotification('批量处理失败：' + error.message, 'error');
      } finally {
        this.batchProcessing = false;
        this.batchProgress = 0;
      }
    },

    // 音频生成
    async previewText() {
      if (!this.canPreview) {
        this.showNotification('请输入文本并选择音色', 'error');
        return;
      }

      // 使用较短的文本进行预览
      const previewText = this.text.substring(0, 100) + (this.text.length > 100 ? '...' : '');

      try {
        this.showNotification('开始实时预览...', 'success');
        await this.streamAudio(previewText);
      } catch (error) {
        this.showNotification('预览失败：' + error.message, 'error');
      }
    },

    // 流式音频播放
    async streamAudio(text) {
      try {
        const response = await fetch('/api/tts/stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: text,
            voiceId: this.selectedVoice,
            engine: this.selectedEngine,
            options: {
              speed: this.speed,
              pitch: this.pitch,
              volume: this.volume,
              emotion: this.selectedEmotion
            }
          })
        });

        if (!response.ok) {
          throw new Error('Stream request failed');
        }

        // 创建一个临时的音频URL并播放
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);

        audio.addEventListener('loadstart', () => {
          this.showNotification('开始播放流式音频...', 'success');
        });

        audio.addEventListener('ended', () => {
          URL.revokeObjectURL(audioUrl); // 清理内存
          this.showNotification('流式播放完成', 'success');
        });

        audio.addEventListener('error', () => {
          URL.revokeObjectURL(audioUrl);
          this.showNotification('播放失败', 'error');
        });

        audio.play();

      } catch (error) {
        console.error('Stream audio error:', error);
        throw error;
      }
    },

    async generateAudio() {
      if (!this.canGenerate) {
        this.showNotification('请检查输入内容和音色选择', 'error');
        return;
      }

      this.generating = true;

      try {
        if (this.mode === 'text') {
          await this.generateSingleAudio();
        } else if (this.mode === 'batch') {
          await this.processBatch();
        }
      } finally {
        this.generating = false;
      }
    },

    async generateSingleAudio() {
      try {
        const response = await axios.post('/api/tts/generate', {
          text: this.text,
          voiceId: this.selectedVoice,
          engine: this.selectedEngine,
          options: {
            speed: this.speed,
            pitch: this.pitch,
            volume: this.volume,
            emotion: this.selectedEmotion
          }
        });

        const result = this.handleApiResponse(response);
        if (result.success && result.data) {
          // 支持base64音频数据
          if (result.data.audio) {
            const audioBlob = new Blob(
              [Uint8Array.from(atob(result.data.audio), c => c.charCodeAt(0))],
              { type: result.data.mimeType || 'audio/mpeg' }
            );
            const audioUrl = URL.createObjectURL(audioBlob);
            result.data.audioUrl = audioUrl; // 为兼容性添加audioUrl
          }
          this.currentAudio = result.data;
          this.showNotification('配音生成成功！', 'success');

          // 自动播放生成的音频
          setTimeout(() => {
            if (this.currentAudio.audioUrl) {
              const audio = new Audio(this.currentAudio.audioUrl);
              audio.play();
              audio.onended = () => {
                if (this.currentAudio.audioUrl.startsWith('blob:')) {
                  URL.revokeObjectURL(this.currentAudio.audioUrl);
                }
              };
            }
          }, 500);
        } else {
          throw new Error(result.msg || '生成失败');
        }
      } catch (error) {
        const errorMsg = error.response?.data?.msg || error.message;
        this.showNotification('生成失败：' + errorMsg, 'error');
      }
    },

    // 音频管理
    async loadProjectAudios() {
      try {
        const response = await axios.get('/api/audio/list');
        const result = this.handleApiResponse(response);
        if (result.success) {
          this.projectAudios = result.data.files || [];
        } else {
          this.projectAudios = [];
          this.showNotification('加载音频列表失败: ' + result.msg, 'error');
        }
      } catch (error) {
        this.projectAudios = [];
        this.showNotification('加载音频列表失败: ' + error.message, 'error');
      }
    },

    refreshAudioList() {
      this.loadProjectAudios();
      this.showNotification('音频列表已刷新', 'success');
    },

    playAudio(audioItem) {
      const audio = new Audio(audioItem.url);
      audio.play();
    },

    downloadAudio(audioItem) {
      const link = document.createElement('a');
      link.href = `/api/audio/download/${audioItem.filename}`;
      link.download = audioItem.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },

    downloadCurrentAudio() {
      if (!this.currentAudio) return;

      // 如果是base64音频，创建blob并下载
      if (this.currentAudio.audio) {
        const byteCharacters = atob(this.currentAudio.audio);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: this.currentAudio.mimeType || 'audio/mpeg' });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${this.currentAudio.voice_id}_${Date.now()}.mp3`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      // 兼容旧的文件下载方式
      else if (this.currentAudio.filename) {
        this.downloadAudio(this.currentAudio);
      }
    },

    async deleteAudio(audioItem) {
      if (!confirm('确定删除这个音频文件吗？')) return;

      try {
        await axios.delete(`/api/audio/${audioItem.filename}`);
        this.showNotification('删除成功', 'success');
        this.loadProjectAudios();

        // 如果删除的是当前音频，清除引用
        if (this.currentAudio?.filename === audioItem.filename) {
          this.currentAudio = null;
        }
      } catch (error) {
        this.showNotification('删除失败', 'error');
      }
    },

    addToProject(audioItem) {
      // 这里可以实现添加到项目的逻辑
      this.showNotification('已添加到当前项目', 'success');
    },

    // 工具方法
    getAudioTitle(audioItem) {
      // 从文件名提取有意义的标题
      const parts = audioItem.filename.split('_');
      if (parts.length >= 3) {
        const voiceName = this.getVoiceName(parts.slice(1, -1).join('_'));
        return `${voiceName} 配音`;
      }
      return audioItem.filename;
    },

    getVoiceName(voiceId) {
      const voice = this.voices.find(v => v.id === voiceId);
      return voice ? voice.name : voiceId;
    },

    formatFileSize(bytes) {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
      return Math.round(bytes / 1048576 * 10) / 10 + ' MB';
    },

    formatDate(dateStr) {
      const date = new Date(dateStr);
      const now = new Date();
      const diff = now - date;

      if (diff < 60000) return '刚刚';
      if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
      if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
      if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';

      return date.toLocaleDateString('zh-CN');
    },

    // 用户偏好
    saveUserPreferences() {
      const preferences = {
        voice: this.selectedVoice,
        speed: this.speed,
        pitch: this.pitch,
        volume: this.volume
      };
      localStorage.setItem('dubbingPreferences', JSON.stringify(preferences));
    },

    loadUserPreferences() {
      const saved = localStorage.getItem('dubbingPreferences');
      if (saved) {
        const prefs = JSON.parse(saved);
        this.selectedVoice = prefs.voice || this.selectedVoice;
        this.speed = prefs.speed || 1.0;
        this.pitch = prefs.pitch || 1.0;
        this.volume = prefs.volume || 1.0;
      }
    },

    // 通知系统
    showNotification(message, type = 'success') {
      this.notification = {
        show: true,
        message,
        type
      };

      setTimeout(() => {
        this.notification.show = false;
      }, 4000);
    }
  },

  // 监听参数变化，自动保存用户偏好
  watch: {
    speed() { this.saveUserPreferences(); },
    pitch() { this.saveUserPreferences(); },
    volume() { this.saveUserPreferences(); },
    selectedVoice() { this.saveUserPreferences(); }
  }
}).mount('#app');