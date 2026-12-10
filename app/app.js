require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
  },
  { timestamps: true }
);

const Item = mongoose.model('Item', itemSchema);

app.get('/', (req, res) => {
  res.send('Hello from Node.js Express + MongoDB app!');
});

app.get('/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'ok',
    database: dbConnected ? 'connected' : 'disconnected',
  });
});

app.get('/items', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database not connected' });
  }

  try {
    const items = await Item.find();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
