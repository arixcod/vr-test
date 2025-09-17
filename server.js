const express = require('express');
const mongoose = require('mongoose');
const { MONGO_URI, PORT } = require('./config');
const adminRoutes = require('./routes/adminRoutes');
const videoRoutes = require('./routes/videoRoutes');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect(MONGO_URI).then(()=>console.log('Mongo connected')).catch(e=>console.error('Mongo err', e));

app.use('/admin', adminRoutes);
app.use('/videos', videoRoutes);

app.get('/', (req,res) => res.send('Video processor API'));
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));