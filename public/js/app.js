const { createApp } = Vue;

createApp({
  data() {
    return {
      text: '',
      charCount: 0,
      selectedVoice: '',
      speed: 1.0,
      pitch: 1.0,
      volume: 1.0,
      generating: false,
      currentAudio: null,
      audioHistory: [],
      voices: [],
      batchText: '',
      batchProcessing: false,
      batchProgress: 0,
      notification: {
        show: false,
        message: '',
        type: 'success'
      }
    };
  },

  computed: {
    canGenerate() {
      return this.text.trim() && this.selectedVoice;
    },

    voiceGroups() {
      const groups = [
        { label: '女声', voices: [] },
        { label: '男声', voices: [] }
      ];

      this.voices.forEach(voice => {
        if (voice.gender === 'female') {
          groups[0].voices.push(voice);
        } else {
          groups[1].voices.push(voice);
        }
      });

      return groups;
    }
  },

  mounted() {
    this.loadVoices();
    this.loadHistory();
    this.loadSavedPreferences();
  },

  methods: {
    async loadVoices() {
      try {
        const response = await axios.get('/api/tts/voices');
        this.voices = response.data;
      } catch (error) {
        this.showNotification('加载音色列表失败', 'error');
      }
    },

    async loadHistory() {
      try {
        const response = await axios.get('/api/audio/list');
        this.audioHistory = response.data.files;
      } catch (error) {
        this.showNotification('加载历史记录失败', 'error');
      }
    },

    loadSavedPreferences() {
      const saved = localStorage.getItem('ttsPreferences');
      if (saved) {
        const prefs = JSON.parse(saved);
        this.selectedVoice = prefs.voice || '';
        this.speed = prefs.speed || 1.0;
        this.pitch = prefs.pitch || 1.0;
        this.volume = prefs.volume || 1.0;
      }
    },

    savePreferences() {
      localStorage.setItem('ttsPreferences', JSON.stringify({
        voice: this.selectedVoice,
        speed: this.speed,
        pitch: this.pitch,
        volume: this.volume
      }));
    },

    updateCharCount() {
      this.charCount = this.text.length;
    },

    async generateAudio() {
      if (!this.canGenerate) return;

      this.generating = true;
      this.savePreferences();

      try {
        const response = await axios.post('/api/tts/generate', {
          text: this.text,
          voiceId: this.selectedVoice,
          speed: parseFloat(this.speed),
          pitch: parseFloat(this.pitch),
          volume: parseFloat(this.volume)
        });

        if (response.data.success) {
          this.currentAudio = response.data;
          this.showNotification('配音生成成功！', 'success');
          this.loadHistory();

          setTimeout(() => {
            const audio = document.querySelector('.audio-control');
            if (audio) audio.play();
          }, 500);
        }
      } catch (error) {
        this.showNotification('生成配音失败：' + (error.response?.data?.details || error.message), 'error');
      } finally {
        this.generating = false;
      }
    },

    async processBatch() {
      if (!this.batchText.trim() || !this.selectedVoice) {
        this.showNotification('请输入批量文本并选择音色', 'error');
        return;
      }

      const lines = this.batchText.split('\n').filter(line => line.trim());
      if (lines.length === 0) {
        this.showNotification('请输入有效的文本', 'error');
        return;
      }

      if (lines.length > 10) {
        this.showNotification('批量处理最多支持10条文本', 'error');
        return;
      }

      this.batchProcessing = true;
      this.batchProgress = 0;

      const items = lines.map(text => ({
        text: text.trim(),
        voiceId: this.selectedVoice,
        options: {
          speed: parseFloat(this.speed),
          pitch: parseFloat(this.pitch),
          volume: parseFloat(this.volume)
        }
      }));

      try {
        const response = await axios.post('/api/tts/batch', { items });

        if (response.data.success) {
          this.showNotification(`批量处理完成！成功：${response.data.successful}，失败：${response.data.failed}`, 'success');
          this.loadHistory();
          this.batchText = '';
        }
      } catch (error) {
        this.showNotification('批量处理失败：' + error.message, 'error');
      } finally {
        this.batchProcessing = false;
        this.batchProgress = 0;
      }
    },

    playAudio(item) {
      const audio = new Audio(item.url);
      audio.play();
    },

    downloadAudio(item) {
      const link = document.createElement('a');
      link.href = `/api/audio/download/${item.filename}`;
      link.download = item.filename;
      link.click();
    },

    async deleteAudio(item) {
      if (!confirm('确定删除这个音频文件吗？')) return;

      try {
        await axios.delete(`/api/audio/${item.filename}`);
        this.showNotification('删除成功', 'success');
        this.loadHistory();

        if (this.currentAudio?.filename === item.filename) {
          this.currentAudio = null;
        }
      } catch (error) {
        this.showNotification('删除失败', 'error');
      }
    },

    async clearAllHistory() {
      if (!confirm('确定清空所有历史记录吗？此操作不可恢复！')) return;

      try {
        await axios.delete('/api/audio/clear');
        this.showNotification('已清空所有记录', 'success');
        this.audioHistory = [];
        this.currentAudio = null;
      } catch (error) {
        this.showNotification('清空失败', 'error');
      }
    },

    refreshHistory() {
      this.loadHistory();
      this.showNotification('历史记录已刷新', 'success');
    },

    clearForm() {
      this.text = '';
      this.charCount = 0;
      this.currentAudio = null;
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

    showNotification(message, type = 'success') {
      this.notification = {
        show: true,
        message,
        type
      };

      setTimeout(() => {
        this.notification.show = false;
      }, 3000);
    }
  }
}).mount('#app');