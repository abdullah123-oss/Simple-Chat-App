const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

router.get('/', async (req, res) => {
  try {
    // optional query params: ?limit=50
    const limit = parseInt(req.query.limit) || 100;
    const messages = await Message.find()
      .sort({ createdAt: 1 })
      .limit(limit)
      .lean();
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


router.post('/', async (req, res) => {
  try {
    const { user, text } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required' });

    const message = new Message({ user: user || 'Anonymous', text });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
