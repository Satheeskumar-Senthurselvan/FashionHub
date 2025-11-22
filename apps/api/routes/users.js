const express = require('express');
const User = require('../models/User');
const { auth, admin, superAdmin, hasAdminAccess } = require('../middleware/auth');
const { logActivity, getClientIp, getUserAgent } = require('../utils/activityLogger');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Add to wishlist
router.post('/wishlist/:productId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.wishlist.includes(req.params.productId)) {
      user.wishlist.push(req.params.productId);
      await user.save();
    }
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove from wishlist
router.delete('/wishlist/:productId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.wishlist = user.wishlist.filter(
      id => id.toString() !== req.params.productId
    );
    await user.save();
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get wishlist
router.get('/wishlist', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist');
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all users (Admin and Super Admin)
router.get('/', auth, admin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user (Admin and Super Admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Super admin can update anyone, admin can only update non-admin users
    if (req.user.role !== 'super_admin' && hasAdminAccess(targetUser.role)) {
      return res.status(403).json({ 
        message: 'Access denied. You cannot modify administrator accounts.' 
      });
    }

    // Super admin can change roles, admin cannot
    if (req.body.role && req.user.role !== 'super_admin') {
      delete req.body.role; // Remove role from update if not super admin
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');
    
    // Log user update activity
    await logActivity({
      userId: req.user._id,
      action: 'user.updated',
      entityType: 'user',
      entityId: user._id.toString(),
      description: `${req.user.name} (${req.user.role}) updated user ${user.name} (${user.role})`,
      metadata: {
        updatedUserId: user._id.toString(),
        updatedUserRole: user.role,
        changes: req.body,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update user role (Super Admin only)
router.put('/:id/role', auth, superAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    const validRoles = ['customer', 'staff', 'admin', 'super_admin'];
    
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ 
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}` 
      });
    }

    const oldUser = await User.findById(req.params.id);
    if (!oldUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');
    
    // Log role change activity
    await logActivity({
      userId: req.user._id,
      action: 'user.role_changed',
      entityType: 'user',
      entityId: user._id.toString(),
      description: `${req.user.name} (super_admin) changed ${user.name}'s role from ${oldUser.role} to ${role}`,
      metadata: {
        targetUserId: user._id.toString(),
        oldRole: oldUser.role,
        newRole: role,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    res.json({ message: `User role updated to ${role}`, user });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete user (Super Admin only)
router.delete('/:id', auth, superAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Log user deletion activity
    await logActivity({
      userId: req.user._id,
      action: 'user.deleted',
      entityType: 'user',
      entityId: user._id.toString(),
      description: `${req.user.name} (super_admin) deleted user ${user.name} (${user.role})`,
      metadata: {
        deletedUserId: user._id.toString(),
        deletedUserRole: user.role,
        deletedUserEmail: user.email,
      },
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    });
    
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;

