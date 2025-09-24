const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

router.get('/list', (req, res) => {
  const audioDir = path.join(__dirname, '..', 'audio');
  const { page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  fs.readdir(audioDir, (err, files) => {
    if (err) {
      return res.status(200).json({
        code: 500,
        msg: '读取音频文件列表失败',
        data: null
      });
    }

    const audioFiles = files
      .filter(file => file.endsWith('.wav') || file.endsWith('.mp3'))
      .map(file => {
        const filepath = path.join(audioDir, file);
        const stats = fs.statSync(filepath);

        const extension = path.extname(file);
        const basename = file.replace(extension, '');
        const parts = basename.split('_');
        const voiceId = parts.slice(1, -1).join('_');
        const timestamp = parseInt(parts[parts.length - 1]);

        return {
          filename: file,
          url: `/audio/${file}`,
          size: stats.size,
          sizeFormatted: formatFileSize(stats.size),
          created: stats.birthtime,
          timestamp: timestamp,
          voiceId: voiceId,
          format: extension.replace('.', ''),
          duration: estimateDuration(stats.size, extension === '.mp3' ? 'mp3' : 'wav')
        };
      })
      .sort((a, b) => b.created - a.created);

    const paginatedFiles = audioFiles.slice(offset, offset + limit);

    res.status(200).json({
      code: 200,
      msg: '获取音频列表成功',
      data: {
        files: paginatedFiles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: audioFiles.length,
          totalPages: Math.ceil(audioFiles.length / limit)
        }
      }
    });
  });
});

router.delete('/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, '..', 'audio', filename);

  if (!filename.endsWith('.wav') && !filename.endsWith('.mp3')) {
    return res.status(200).json({
      code: 400,
      msg: '无效的文件类型',
      data: null
    });
  }

  if (!fs.existsSync(filepath)) {
    return res.status(200).json({
      code: 404,
      msg: '文件不存在',
      data: null
    });
  }

  fs.unlink(filepath, (err) => {
    if (err) {
      return res.status(200).json({
        code: 500,
        msg: '删除文件失败',
        data: null
      });
    }
    res.status(200).json({
      code: 200,
      msg: '文件删除成功',
      data: null
    });
  });
});

router.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, '..', 'audio', filename);

  if (!filename.endsWith('.wav') && !filename.endsWith('.mp3')) {
    return res.status(200).json({
      code: 400,
      msg: '无效的文件类型',
      data: null
    });
  }

  if (!fs.existsSync(filepath)) {
    return res.status(200).json({
      code: 404,
      msg: '文件不存在',
      data: null
    });
  }

  res.download(filepath, filename);
});

router.delete('/clear', (_req, res) => {
  const audioDir = path.join(__dirname, '..', 'audio');

  fs.readdir(audioDir, (err, files) => {
    if (err) {
      return res.status(200).json({
        code: 500,
        msg: '读取目录失败',
        data: null
      });
    }

    const audioFiles = files.filter(file => file.endsWith('.wav') || file.endsWith('.mp3'));
    let deleted = 0;
    let failed = 0;

    audioFiles.forEach(file => {
      try {
        fs.unlinkSync(path.join(audioDir, file));
        deleted++;
      } catch (error) {
        failed++;
      }
    });

    res.status(200).json({
      code: 200,
      msg: '批量清理完成',
      data: {
        deleted,
        failed,
        total: wavFiles.length
      }
    });
  });
});

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
  return Math.round(bytes / 1048576 * 10) / 10 + ' MB';
}

function estimateDuration(fileSize, format = 'wav') {
  if (format === 'mp3') {
    // MP3 at 128kbps ≈ 16KB/s
    return Math.round(fileSize / 16000 * 10) / 10;
  } else {
    // WAV at 24kHz, 16bit, mono
    return Math.round(fileSize / (24000 * 2) * 10) / 10;
  }
}

module.exports = router;