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
      return res.status(500).json({ error: 'Failed to list audio files' });
    }

    const audioFiles = files
      .filter(file => file.endsWith('.wav'))
      .map(file => {
        const filepath = path.join(audioDir, file);
        const stats = fs.statSync(filepath);

        const parts = file.replace('.wav', '').split('_');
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
          duration: estimateDuration(stats.size)
        };
      })
      .sort((a, b) => b.created - a.created);

    const paginatedFiles = audioFiles.slice(offset, offset + limit);

    res.json({
      files: paginatedFiles,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: audioFiles.length,
        totalPages: Math.ceil(audioFiles.length / limit)
      }
    });
  });
});

router.delete('/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, '..', 'audio', filename);

  if (!filename.endsWith('.wav')) {
    return res.status(400).json({ error: 'Invalid file type' });
  }

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  fs.unlink(filepath, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete file' });
    }
    res.json({ success: true, message: 'File deleted successfully' });
  });
});

router.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, '..', 'audio', filename);

  if (!filename.endsWith('.wav')) {
    return res.status(400).json({ error: 'Invalid file type' });
  }

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.download(filepath, filename);
});

router.delete('/clear', (_req, res) => {
  const audioDir = path.join(__dirname, '..', 'audio');

  fs.readdir(audioDir, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read directory' });
    }

    const wavFiles = files.filter(file => file.endsWith('.wav'));
    let deleted = 0;
    let failed = 0;

    wavFiles.forEach(file => {
      try {
        fs.unlinkSync(path.join(audioDir, file));
        deleted++;
      } catch (error) {
        failed++;
      }
    });

    res.json({
      success: true,
      deleted,
      failed,
      total: wavFiles.length
    });
  });
});

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
  return Math.round(bytes / 1048576 * 10) / 10 + ' MB';
}

function estimateDuration(fileSize) {
  return Math.round(fileSize / (24000 * 2) * 10) / 10;
}

module.exports = router;