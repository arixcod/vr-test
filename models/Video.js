const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  title: String,
  description: String,
  videoLink: String,
  originalVideo: String,
  thumbnail: String,
  duration: Number,
  folder: String,
  createdAt: { type: Date, default: Date.now }
}, { collection: 'virtual-darshan' });

module.exports = mongoose.model('Video', schema);