const express = require('express');
const Content = require('../models/Content');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();

// Get content by key
router.get('/:key', async (req, res) => {
  try {
    const content = await Content.findOne({ key: req.params.key });
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all content
router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    const query = type ? { type } : {};
    const content = await Content.find(query);
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create/Update content (Admin)
router.post('/:key', auth, admin, async (req, res) => {
  try {
    const content = await Content.findOneAndUpdate(
      { key: req.params.key },
      {
        key: req.params.key,
        ...req.body,
        updatedAt: Date.now(),
      },
      { upsert: true, new: true, runValidators: true }
    );
    res.json(content);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete content (Admin)
router.delete('/:key', auth, admin, async (req, res) => {
  try {
    const content = await Content.findOneAndDelete({ key: req.params.key });
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }
    res.json({ message: 'Content deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

