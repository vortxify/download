const express = require('express');
const { exec } = require('child_process');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Escape shell-unsafe input (basic safety — url only, no quotes allowed through)
function isSafeUrl(url) {
  return typeof url === 'string' && /^https?:\/\/[^\s"'`;|&$<>]+$/.test(url);
}

// Get video info (title, thumbnail, available formats)
app.post('/api/info', (req, res) => {
  const { url } = req.body;
  if (!isSafeUrl(url)) return res.status(400).json({ error: 'Invalid URL' });

  const cmd = `yt-dlp -j --no-playlist "${url}"`;
  exec(cmd, { maxBuffer: 1024 * 1024 * 10 }, (err, stdout, stderr) => {
    if (err) {
      console.error(stderr);
      return res.status(500).json({ error: 'Could not fetch video info' });
    }
    try {
      const data = JSON.parse(stdout);
      const formats = (data.formats || [])
        .filter(f => f.url && (f.vcodec !== 'none' || f.acodec !== 'none'))
        .map(f => ({
          format_id: f.format_id,
          ext: f.ext,
          resolution: f.resolution || (f.acodec !== 'none' && f.vcodec === 'none' ? 'audio only' : 'unknown'),
          filesize: f.filesize || f.filesize_approx || null,
        }));
      res.json({
        title: data.title,
        thumbnail: data.thumbnail,
        duration: data.duration,
        formats,
      });
    } catch (e) {
      res.status(500).json({ error: 'Failed to parse video info' });
    }
  });
});

// Get a direct download link for a chosen format (or best by default)
app.post('/api/download-link', (req, res) => {
  const { url, format_id } = req.body;
  if (!isSafeUrl(url)) return res.status(400).json({ error: 'Invalid URL' });

  const fmt = format_id ? format_id.replace(/[^a-zA-Z0-9_.-]/g, '') : 'best';
  const cmd = `yt-dlp -f "${fmt}" -g --no-playlist "${url}"`;

  exec(cmd, { maxBuffer: 1024 * 1024 * 10 }, (err, stdout, stderr) => {
    if (err) {
      console.error(stderr);
      return res.status(500).json({ error: 'Could not resolve download link' });
    }
    const links = stdout.trim().split('\n').filter(Boolean);
    res.json({ links });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
