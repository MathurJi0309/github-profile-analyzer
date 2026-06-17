require('dotenv').config();
const express = require('express');
const cors = require('cors');

const profileRoutes = require('./routes/profileRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
// this is just for the loging we can also this into the file but right now i am adding as a log 
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

//this is the apis mention in the project

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'GitHub Profile Analyzer API is running',
    endpoints: {
      analyze: 'POST /api/profiles/analyze  body: { "username": "octocat" }',
      listAll: 'GET /api/profiles?page=1&limit=20&sortBy=followers_count&order=DESC',
      getOne: 'GET /api/profiles/:username',
      deleteOne: 'DELETE /api/profiles/:username'
    }
  });
});

app.use('/api/profiles', profileRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});


//centrelize error handling
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;
