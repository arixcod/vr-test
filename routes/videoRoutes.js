const express = require('express');
const Video = require('../models/Video');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const docs = await Video.find().sort({ createdAt: -1 }).limit(100);
    res.json(docs);
  } catch (err) {
    console.error('list videos err', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;