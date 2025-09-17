const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { generateHLS } = require('../ffmpegUtils');
const { uploadFileToS3, uploadDirectoryToS3 } = require('../s3Utils');
const Video = require('../models/Video');

const upload = multer({ dest: 'uploads/' });
const router = express.Router();

router.post('/upload', upload.single('video'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const outputDir = path.join(__dirname, '..', 'output', Date.now().toString());
    fs.mkdirSync(outputDir, { recursive: true });

    await generateHLS(file.path, outputDir);

    const folder = path.basename(outputDir);

    // Upload original video
    const originalKey = `videos/${folder}/original/${file.originalname}`;
    await uploadFileToS3(undefined, file.path, originalKey);
    const originalUrl = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${originalKey}`;

    // Upload HLS
    await uploadDirectoryToS3(undefined, outputDir, `videos/${folder}`);

    const videoUrl = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/videos/${folder}/master.m3u8`;

    const doc = await Video.create({
      title,
      description,
      videoLink: videoUrl,
      originalVideo: originalUrl,
      folder
    });

    res.json(doc);
  } catch (err) {
    console.error('upload error', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;