const express = require('express');
const Activity = require('../models/Activity');
const { auth, admin, superAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all activities (Admin and Super Admin only)
// Super admin can see all activities, admin can see activities except super admin actions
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
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Handle user filtering with role-based access control
    if (req.user.role === 'super_admin') {
      // Super admin can view ALL activities (super admin, admin, staff, customer)
      // If specific userId is requested, filter by that user
      if (userId) {
        query.user = userId;
      }
      // If no userId specified, query remains empty for user field, meaning all users
    } else {
      // Regular admin can view activities from admin, staff, and customers
      // But NOT from super admins (for security)
      const User = require('../models/User');
      const superAdminUsers = await User.find({ role: 'super_admin' }).select('_id');
      const superAdminIds = superAdminUsers.map(u => u._id);
      
      // If specific userId is requested, check if it's a super admin
      if (userId) {
        // Regular admins cannot view activities of super admin users
        if (superAdminIds.some(id => id.toString() === userId)) {
          return res.status(403).json({ 
            message: 'Access denied. Cannot view super admin activities.' 
          });
        }
        query.user = userId;
      } else {
        // Exclude activities by super admin users only
        // This allows viewing activities from: admin, staff, and customers
        query.user = { $nin: superAdminIds };
      }
    }
    
    const activities = await Activity.find(query)
      .populate('user', 'name email role')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const filteredActivities = activities;
    
    // Count with same query
    const countQuery = { ...query };
    const total = await Activity.countDocuments(countQuery);

    res.json({
      activities: filteredActivities,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get recent activities (last 24 hours)
// Super admin can see all activities, admin can see activities except super admin actions
router.get('/recent', auth, admin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const query = {
      createdAt: { $gte: yesterday },
    };

    // Role-based access control for recent activities
    if (req.user.role === 'super_admin') {
      // Super admin can see ALL recent activities (super admin, admin, staff, customer)
      // No user filter needed - will return all activities
    } else {
      // Regular admin can see activities from admin, staff, and customers
      // But NOT from super admins (for security)
      const User = require('../models/User');
      const superAdminUsers = await User.find({ role: 'super_admin' }).select('_id');
      const superAdminIds = superAdminUsers.map(u => u._id);
      
      // Exclude activities by super admin users only
      // This allows viewing activities from: admin, staff, and customers
      query.user = { $nin: superAdminIds };
    }

    const activities = await Activity.find(query)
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
// Super admin can see all statistics, admin can see statistics except super admin activities
router.get('/stats', auth, admin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateQuery = {};
    
    if (startDate || endDate) {
      dateQuery.createdAt = {};
      if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
      if (endDate) dateQuery.createdAt.$lte = new Date(endDate);
    }

    // Role-based access control for statistics
    let userFilter = {};
    if (req.user.role === 'super_admin') {
      // Super admin can see ALL statistics (super admin, admin, staff, customer)
      // No user filter needed - will include all activities
      userFilter = {};
    } else {
      // Regular admin can see statistics from admin, staff, and customers
      // But NOT from super admins (for security)
      const User = require('../models/User');
      const superAdminUsers = await User.find({ role: 'super_admin' }).select('_id');
      const superAdminIds = superAdminUsers.map(u => u._id);
      // Exclude activities by super admin users only
      // This allows viewing statistics from: admin, staff, and customers
      userFilter = { user: { $nin: superAdminIds } };
    }

    // Combine date query with user filter
    const matchQuery = { ...dateQuery, ...userFilter };

    const [
      totalActivities,
      activitiesByAction,
      activitiesByEntity,
      topUsers,
    ] = await Promise.all([
      Activity.countDocuments(matchQuery),
      Activity.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Activity.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$entityType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Activity.aggregate([
        { $match: matchQuery },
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
        // Filter out super admin users from results if not super admin
        ...(req.user.role !== 'super_admin' ? [{ $match: { 'user.role': { $ne: 'super_admin' } } }] : []),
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

