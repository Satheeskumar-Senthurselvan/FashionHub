const express = require('express');
const Activity = require('../models/Activity');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();

// Get all activities (Admin only)
router.get('/', auth, admin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      action,
      entityType,
      userId,
      startDate,
      endDate,
    } = req.query;

    const query = {};

    if (action) query.action = action;
    if (entityType) query.entityType = entityType;
    if (userId) query.user = userId;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const activities = await Activity.find(query)
      .populate('user', 'name email role')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Activity.countDocuments(query);

    res.json({
      activities,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get recent activities (last 24 hours)
router.get('/recent', auth, admin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const activities = await Activity.find({
      createdAt: { $gte: yesterday },
    })
      .populate('user', 'name email role')
      .sort('-createdAt')
      .limit(limit)
      .exec();

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get activity statistics
router.get('/stats', auth, admin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateQuery = {};
    
    if (startDate || endDate) {
      dateQuery.createdAt = {};
      if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
      if (endDate) dateQuery.createdAt.$lte = new Date(endDate);
    }

    const [
      totalActivities,
      activitiesByAction,
      activitiesByEntity,
      topUsers,
    ] = await Promise.all([
      Activity.countDocuments(dateQuery),
      Activity.aggregate([
        { $match: dateQuery },
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Activity.aggregate([
        { $match: dateQuery },
        { $group: { _id: '$entityType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Activity.aggregate([
        { $match: dateQuery },
        { $group: { _id: '$user', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: '$user' },
        { $project: { 'user.password': 0 } },
      ]),
    ]);

    res.json({
      totalActivities,
      activitiesByAction,
      activitiesByEntity,
      topUsers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

